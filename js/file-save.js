// ⚠ נוצר אוטומטית מ-dev/engine/js/file-save.js (node ../engine/sync.js). לא לערוך כאן: עורכים ב-dev/engine ומסנכרנים. engine:3524f16cba2c
// ===== שמירת קובץ של האתר מתוך הדפדפן (למורה בלבד) =====
// משמש את דף הניהול (site.js) ואת סימוני האישור (approvals.json).
// כרום חוסם שמירה מדף אינטרנט לקבצי .js ("Aborted due to security policy"), ובניסיון כזה הקובץ המקורי נמחק.
// לכן לקובץ .js (site.js) לא מנסים לכתוב: התוכן מועתק ללוח, ומבקשים מ-Claude לשמור אותו בקובץ.
// בפעם הראשונה בוחרים את הקובץ הקיים בתיקייה PythonCard. הדפדפן זוכר את הבחירה (ב-IndexedDB),
// ובפעמים הבאות שומרים ישר לאותו קובץ, בלי חלון בחירה.
// בדפדפנים בלי גישה לקבצים (Firefox, Safari) הקובץ יורד, ומעבירים אותו ידנית לתיקייה PythonCard.
// FileSave.save("site.js", text, status, forceChoose) → true אם נשמר ישירות בקובץ

const FileSave = (() => {
  const DB = { name: "pycard-admin", store: "handles" };
  const handles = {};
  function idb(mode, fn) {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open(DB.name, 1);
      open.onupgradeneeded = () => open.result.createObjectStore(DB.store);
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        let tx, req;
        try { tx = open.result.transaction(DB.store, mode); req = fn(tx.objectStore(DB.store)); }
        catch (e) { reject(e); return; }
        tx.oncomplete = () => resolve(req && req.result);
        tx.onerror = () => reject(tx.error);
      };
    });
  }
  // המפתח "site" נשמר כך מהגרסה הקודמת של דף הניהול
  const keyOf = name => name.replace(/\.js$/, "");
  const loadHandle = name => idb("readonly", st => st.get(keyOf(name))).catch(() => null);
  const saveHandle = (name, h) => idb("readwrite", st => st.put(h, keyOf(name))).catch(() => {});
  const forgetHandle = name => { handles[name] = null; return idb("readwrite", st => st.delete(keyOf(name))).catch(() => {}); };

  async function getFile(name, forceChoose) {
    if (!forceChoose) {
      const h = handles[name] = handles[name] || await loadHandle(name);
      if (h) {
        const ok = (await h.queryPermission({ mode: "readwrite" })) === "granted"
          || (await h.requestPermission({ mode: "readwrite" })) === "granted";
        if (ok) return h;
      }
    }
    const [h] = await window.showOpenFilePicker({
      id: ("pycard-" + keyOf(name)).replace(/[^\w-]/g, "_").slice(0, 32),   // כרום: רק אותיות, ספרות, - ו-_, עד 32 תווים (נקודה = TypeError)
      types: [{ description: name, accept: { "application/json": [".json"] } }]
    });
    if (h.name !== name) throw new Error("wrong-file");
    if ((await h.requestPermission({ mode: "readwrite" })) !== "granted") throw new Error("no-permission");
    handles[name] = h; await saveHandle(name, h);
    return h;
  }

  async function blocked(name, text, status) {
    let copied = false;
    try { await navigator.clipboard.writeText(text); copied = true; } catch {}
    status(`כרום לא מרשה לשמור מהדפדפן לקובץ <b>${name}</b>. ` + (copied
      ? `התוכן החדש הועתק: הדביקו אותו בשיחה עם Claude ובקשו לשמור אותו ב-${name}.`
      : `לא הצלחתי להעתיק את התוכן. בקשו מ-Claude לעזור.`));
    return false;
  }

  async function save(name, text, status, forceChoose) {
    if (/\.js$/.test(name)) return blocked(name, text, status);
    if (window.showOpenFilePicker) {
      try {
        if (forceChoose || !(handles[name] || await loadHandle(name)))
          status(`בחלון שנפתח, היכנסו לתיקייה PythonCard ובחרו את הקובץ <b>${name}</b>.`);
        const h = await getFile(name, forceChoose);
        const w = await h.createWritable();
        await w.write(text); await w.close();
        return true;
      } catch (err) {
        if (err) console.warn("FileSave", name, err);
        if (err && err.name === "AbortError" && /security|safe browsing/i.test(err.message || "")) return blocked(name, text, status);
        if (err && err.name === "AbortError") { status("השמירה בוטלה."); return false; }
        if (err && err.message === "wrong-file") { status(`נבחר קובץ אחר. צריך לבחור את הקובץ <b>${name}</b> בתיקייה PythonCard.`); handles[name] = null; return false; }
        if (err && err.message === "no-permission") { status("לא ניתנה הרשאה לשמור בקובץ."); return false; }
        // הקובץ שהדפדפן זכר כבר לא זמין (למשל הוחלף או הועבר): שוכחים אותו ומבקשים לבחור שוב.
        // לא עוברים להורדה: הורדה יוצרת עותק חדש (למשל "approvals (1).json") במקום לשמור בקובץ של האתר.
        await forgetHandle(name);
        if (!forceChoose) return save(name, text, status, true);
        status(`לא הצלחתי לשמור בקובץ <b>${name}</b> (${(err && (err.name || err.message)) || "שגיאה"}). נסו שוב, ובחרו את הקובץ בתיקייה PythonCard.`);
        return false;
      }
    }
    // גיבוי: הורדת הקובץ
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: /\.json$/.test(name) ? "application/json" : "text/javascript" }));
    a.download = name; a.click();
    status(`הדפדפן הזה לא מאפשר שמירה ישירה. הקובץ ${name} ירד: העבירו אותו לתיקייה PythonCard והחליפו את הקיים.`);
    return false;
  }

  return { save };
})();
