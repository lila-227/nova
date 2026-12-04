//change navbar styles on scroll

window.addEventListener('scroll',() => {
    document.querySelector('nav').classList.toggle('window-scroll',window.scrollY > 0)
});

//show and hide nav menu 
const menu = document.querySelector(".nav_menu");
const menuBtn = document.querySelector("#open-menu-btn");
const closeBtn = document.querySelector("#close-menu-btn");

menuBtn.addEventListener('click',() => {
    menu.style.display = "flex";
    closeBtn.style.display = "inline-block";
    menuBtn.style.display = "none";
    
});

//close nav menu 
const closeNav = () => {
    menu.style.display = "none";
    closeBtn.style.display = "none";
    menuBtn.style.display = "inline-block";
} 

closeBtn.addEventListener('click' , closeNav)

// categories
function startApp() {

const container   = document.querySelector(".courses__container");
const searchInput = document.getElementById("search");
const nameInput   = document.getElementById("inputproduct");
const addBtn      = document.getElementById("addbtn");
const CHAT_LINK = container.dataset.chatLink || null;

if (!container) {
  console.warn("script.js: لم يتم العثور على العنصر .courses__container في هذه الصفحة");
  return;
}

const STORAGE_KEY  = "courses-data:" + location.pathname;
const DEFAULT_IMG  = "imgs/default.jpg";   
const DEFAULT_DESC = "لا يوجد وصف بعد. اضغط تعديل لإضافة وصف.";

let courses = [];

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
  } catch (e) {
    console.error("تعذر الحفظ:", e);
    alert("تعذر حفظ التغييرات، قد تكون مساحة التخزين ممتلئة (بسبب كثرة الصور).");
  }
}
// courses
function loadFromDOM() {
  return [...container.querySelectorAll(".course")].map((card, i) => ({
    id: Date.now() + i,
    img: card.querySelector("img")?.getAttribute("src") || DEFAULT_IMG,
    title: card.querySelector("h4")?.textContent.trim() || "",
    desc: card.querySelector("p")?.textContent.trim() || "",
    link: card.querySelector("a")?.getAttribute("href") || "#",
  }));
}


/*
const resetBtn = document.createElement("button");
resetBtn.type = "button";
resetBtn.className = "btn btn-primary";
resetBtn.textContent = "استرجاع المواد الأصلية";
resetBtn.style.margin = "1rem auto";
resetBtn.addEventListener("click", () => {
  if (confirm("هترجع كل المواد للوضع الأصلي وهتتمسح تعديلاتك. متأكد؟")) {
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  }
});
container.parentElement.insertBefore(resetBtn, container);
*/


function init() {
  let stored = null;
  try {
    stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch (e) {}

  courses = Array.isArray(stored) ? stored : loadFromDOM();
  render();
  save();
}

// button

function cardHTML(c) {
  return `
    <article class="course" data-id="${c.id}">
      <div class="courses__img">
        <img src="${esc(c.img)}" alt="${esc(c.title)}">
      </div>
      <div class="courses__info">
        <h4>${esc(c.title)}</h4>
        <p>${esc(c.desc)}</p>
        <a href="${esc(CHAT_LINK || c.link)}" class="btn btn-primary">تعرف على المزيد</a>
        <div class="course__actions">
          <button type="button" class="btn btn-primary edit-btn">تعديل</button>
          <button type="button" class="btn btn-primary delete-btn">حذف</button>
        </div>
      </div>
    </article>`;
}

function render() {
  container.innerHTML = courses.map(cardHTML).join("");
  applySearch();
}

// search box

function applySearch() {
  const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
  let visible = 0;

  container.querySelectorAll(".course").forEach((card) => {
    const text = (
      card.querySelector("h4").textContent +
      " " +
      card.querySelector("p").textContent
    ).toLowerCase();
    const match = text.includes(q);
    card.style.display = match ? "" : "none";
    if (match) visible++;
  });

  //دي هتظهرلي رسالة تنبيه 

  let msg = document.getElementById("no-results");
  if (visible === 0 && courses.length > 0) {
    if (!msg) {
      msg = document.createElement("p");
      msg.id = "no-results";
      msg.textContent = "لا توجد نتائج مطابقة للبحث";
      msg.style.cssText = "grid-column:1/-1;text-align:center;font-size:1.2rem;";
      container.appendChild(msg);
    }
  } else if (msg) {
    msg.remove();
  }
}

searchInput?.addEventListener("input", applySearch);

// add

nameInput?.addEventListener("input", () => {
  if (addBtn) addBtn.disabled = nameInput.value.trim() === "";
});

function addCourse() {
  if (!nameInput) return;
  const title = nameInput.value.trim();
  if (!title) return;

  courses.push({
    id: Date.now(),
    img: DEFAULT_IMG,
    title: title,
    desc: DEFAULT_DESC,
    link: "#",
  });

  nameInput.value = "";
  if (addBtn) addBtn.disabled = true;
  save();
  render();


  container.lastElementChild?.scrollIntoView({ behavior: "smooth", block: "center" });
}

addBtn?.addEventListener("click", addCourse);

nameInput?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    addCourse();
  }
});


document.querySelector(".section-1 form")?.addEventListener("submit", (e) => e.preventDefault());

// img

function readImage(file, maxSize = 600) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      return reject(new Error("الملف المختار ليس صورة"));
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("تعذر قراءة الملف"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("تعذر فتح الصورة"));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// editing and delete

function imageDialog(courseTitle) {
  return new Promise((resolve) => {
    const overlay = document.createElement("div");
    overlay.style.cssText =
      "position:fixed;inset:0;background:rgba(0,0,0,.6);display:flex;" +
      "align-items:center;justify-content:center;z-index:9999;padding:1rem;";

    const box = document.createElement("div");
    box.dir = "rtl";
    box.style.cssText =
      "background:#182933;color:#fff;border-radius:1.5rem;padding:1.5rem 2rem;" +
      "width:100%;max-width:26rem;box-shadow:0 1rem 3rem rgba(0,0,0,.5);text-align:center;";

    box.innerHTML = `
      <h4 style="margin-bottom:1rem;">تغيير صورة المادة</h4>
      <p style="margin-bottom:1rem;font-size:.95rem;">${esc(courseTitle)}</p>
      <input type="file" accept="image/*" style="width:100%;margin-bottom:1.2rem;color:#fff;">
      <div style="display:flex;gap:1rem;justify-content:center;">
        <button type="button" class="btn btn-primary" data-act="ok" style="cursor:pointer;padding:.6rem 1.6rem;">حفظ الصورة</button>
        <button type="button" class="btn btn-primary" data-act="skip" style="cursor:pointer;padding:.6rem 1.6rem;">تخطي</button>
      </div>`;

    overlay.appendChild(box);
    document.body.appendChild(overlay);

    const input = box.querySelector("input");

    function close(result) {
      document.removeEventListener("keydown", onKey);
      overlay.remove();
      resolve(result);
    }
    function onKey(e) {
      if (e.key === "Escape") close(null);
    }
    document.addEventListener("keydown", onKey);

    box.querySelector('[data-act="skip"]').addEventListener("click", () => close(null));
    box.querySelector('[data-act="ok"]').addEventListener("click", () => {
      if (!input.files[0]) {
        alert("اختر صورة أولًا، أو اضغط تخطي");
        return;
      }
      close(input.files[0]);
    });
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) close(null);
    });
  });
}

container.addEventListener("click", async (e) => {
  const card = e.target.closest(".course");
  if (!card) return;
  const id = Number(card.dataset.id);
  const course = courses.find((c) => c.id === id);
  if (!course) return;

  // delete
  if (e.target.closest(".delete-btn")) {
    if (confirm(`هل تريد حذف "${course.title}"؟`)) {
      courses = courses.filter((c) => c.id !== id);
      save();
      render();
    }
    return;
  }

  // edit

  if (e.target.closest(".edit-btn")) {
    const newTitle = prompt("اسم المادة:", course.title);
    if (newTitle === null) return; 

    const newDesc = prompt("الوصف:", course.desc);
    if (newDesc === null) return;

    let newImg = course.img;
    const file = await imageDialog(newTitle.trim() || course.title);
    if (file) {
      try {
        newImg = await readImage(file);
      } catch (err) {
        alert(err.message);
      }
    }

    if (newTitle.trim() !== "") course.title = newTitle.trim();
    course.desc = newDesc.trim();
    course.img = newImg;
    save();
    render();
  }
});


init();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startApp);
} else {
  startApp();
}