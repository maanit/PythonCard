// ⚠ נוצר אוטומטית מ-dev/engine/js/file-save.js (node ../engine/sync.js). לא לערוך כאן: עורכים ב-dev/engine ומסנכרנים. engine:d1107028da56
// ===== שמירת קובץ של האתר מתוך הדפדפן (למורה בלבד) =====
// משמש את דף הניהול (site.js) ואת סימוני האישור (approvals.js).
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
      id: "pycard-" + keyOf(name),
      types: [{ description: name, accept: { "text/javascript": [".js"] } }]
    });
    if (h.name !== name) throw new Error("wrong-file");
    if ((await h.requestPermission({ mode: "readwrite" })) !== "granted") throw new Error("no-permission");
    handles[name] = h; await saveHandle(name, h);
    return h;
  }

  async function save(name, text, status, forceChoose) {
    if (window.showOpenFilePicker) {
      try {
        if (forceChoose || !(handles[name] || await loadHandle(name)))
          status(`בחלון שנפתח, היכנסו לתיקייה PythonCard ובחרו את הקובץ <b>${name}</b>.`);
        const h = await getFile(name, forceChoose);
        const w = await h.createWritable();
        await w.write(text); await w.close();
        return true;
      } catch (err) {
        if (err && err.name === "AbortError") { status("השמירה בוטלה."); return false; }
        if (err && err.message === "wrong-file") { status(`נבחר קובץ אחר. צריך לבחור את הקובץ <b>${name}</b> בתיקייה PythonCard.`); handles[name] = null; return false; }
        if (err && err.message === "no-permission") { status("לא ניתנה הרשאה לשמור בקובץ."); return false; }
      }
    }
    // גיבוי: הורדת הקובץ
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/javascript" }));
    a.download = name; a.click();
    status(`הדפדפן הזה לא מאפשר שמירה ישירה. הקובץ ${name} ירד: העבירו אותו לתיקייה PythonCard והחליפו את הקיים.`);
    return false;
  }

  return { save };
})();
