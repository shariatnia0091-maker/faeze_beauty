(() => {
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");
  menuButton?.addEventListener("click", () => {
    const opened = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(opened));
  });
  nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
  }));

  const lightbox = document.getElementById("lightbox");
  const lightboxImage = lightbox?.querySelector("img");
  document.querySelectorAll(".photo-open").forEach(item => item.addEventListener("click", () => {
    lightboxImage.src = item.dataset.full;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
  }));
  const closeLightbox = () => {
    lightbox?.classList.remove("open");
    lightbox?.setAttribute("aria-hidden", "true");
    if (lightboxImage) lightboxImage.src = "";
  };
  lightbox?.querySelector(".lightbox-close")?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", e => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeLightbox(); });

  // Gallery filters keep photos and videos independently browsable.
  const filterButtons = document.querySelectorAll(".filter");
  const galleryItems = document.querySelectorAll(".gallery-item[data-kind]");
  filterButtons.forEach(button => button.addEventListener("click", () => {
    filterButtons.forEach(b => b.classList.toggle("active", b === button));
    const filter = button.dataset.filter;
    galleryItems.forEach(item => {
      const kind = item.dataset.kind;
      const category = item.dataset.category || "";
      item.hidden = !(filter === "all" || (filter === "photo" && kind === "photo") || (filter === "video" && kind === "video") || category === filter);
    });
  }));

  const priceMap = {
    "کاشت ناخن ژل":"۷۵۰ هزار تومان",
    "کاشت ناخن پودر":"۶۵۰ هزار تومان",
    "موخوره‌گیری":"بسته به حجم و اندازه مو",
    "رنگ مو":"بسته به مدل و بلندی مو",
    "کراتین":"بسته به حجم و اندازه مو",
    "فیشیال":"شروع از ۱ میلیون تومان",
    "پدیکور پا":"۸۰۰ هزار تومان",
    "میکاپ":"با فائزه: ۲ تا ۸ میلیون تومان؛ با پرسنل: شروع از ۱ میلیون تومان",
    "شینیون":"۸۰۰ هزار تا ۴ میلیون تومان",
    "میکرو ابرو و فیشیدینگ":"۳ میلیون تومان",
    "بن مژه":"۲ میلیون و ۵۰۰ هزار تومان"
  };
  const serviceSelect = document.getElementById("customer-service");
  const selectedPrice = document.getElementById("selected-price");
  serviceSelect?.addEventListener("change", () => {
    const value = serviceSelect.value;
    selectedPrice.textContent = value ? ("قیمت: " + (priceMap[value] || "تعیین نشده")) : "قیمت خدمت پس از انتخاب نمایش داده می‌شود.";
  });

  const rubikaId = "Faezepirvali_Beauty";
  const rubikaUrl = "https://rubika.ir/" + rubikaId;
  const phoneNumber = "+989306504658";
  const toast = document.getElementById("toast");
  let toastTimer;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 4200);
  }
  function formMessage(form, kind) {
    const d = new FormData(form);
    const val = key => (d.get(key) || "").toString().trim() || "تعیین نشده";
    if (kind === "customer") {
      return [
        "سلام، برای رزرو نوبت سالن زیبایی فائزه درخواست هماهنگی دارم.",
        "نام و نام خانوادگی: " + val("name"),
        "شماره تماس: " + val("phone"),
        "خدمت موردنظر: " + val("service"),
        "تاریخ پیشنهادی: " + val("date"),
        "ساعت پیشنهادی: " + val("time"),
        "توضیحات: " + (val("note") === "تعیین نشده" ? "ندارد" : val("note"))
      ].join("\n");
    }
    return [
      "سلام، برای دریافت اطلاعات آموزشگاه فائزه درخواست راهنمایی دارم.",
      "نام و نام خانوادگی: " + val("name"),
      "شماره تماس: " + val("phone"),
      "دوره یا موضوع موردنظر: " + val("course"),
      "سؤال یا توضیحات: " + (val("note") === "تعیین نشده" ? "ندارد" : val("note"))
    ].join("\n");
  }
  async function sendForm(kind, channel) {
    const form = kind === "customer" ? document.getElementById("customer-form") : document.getElementById("academy-request-form");
    if (!form || !form.reportValidity()) return;
    const message = formMessage(form, kind);
    const note = document.getElementById(kind === "customer" ? "customer-note" : "academy-note");
    if (channel === "sms") {
      const smsUrl = "sms:" + phoneNumber + "?body=" + encodeURIComponent(message);
      window.location.href = smsUrl;
      if (note) note.textContent = "پیامک در برنامه پیام‌رسان گوشی آماده می‌شود؛ لطفاً متن و گیرنده را بررسی و ارسال کن.";
      return;
    }
    // Open Rubika directly from the user gesture; copy the prepared message for pasting.
    window.open(rubikaUrl, "_blank", "noopener");
    try {
      await navigator.clipboard.writeText(message);
      const msg = "متن درخواست کپی شد. در گفت‌وگوی روبیکا آن را جای‌گذاری و ارسال کن.";
      if (note) note.textContent = msg;
      showToast(msg);
    } catch (_) {
      window.prompt("متن درخواست را کپی کن و در روبیکا برای سالن بفرست:", message);
      if (note) note.textContent = "گفت‌وگوی روبیکا باز شد؛ متن درخواست را از پنجره بازشده کپی و ارسال کن.";
    }
  }
  document.querySelectorAll("[data-form][data-channel]").forEach(button => {
    button.addEventListener("click", () => sendForm(button.dataset.form, button.dataset.channel));
  });
})();