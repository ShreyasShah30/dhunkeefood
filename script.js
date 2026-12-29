(function () {
     // Images required immediately on the homepage
    const priorityImages = [
        "assets/web/hd_bg2.webp",
        "assets/web/hd_bg3.webp",
        "assets/web/hd_bg4.webp",
        "assets/web/hd_bg1.webp"
    ];

    // Important meal images - preload for Meal Plans page
    const mealImages = [
        "assets/web/champ_meal.webp",
        "assets/web/champion_meal.webp",
        "assets/web/little_champ_meal.webp",
        "assets/web/superior_meal.webp",
        "assets/web/super_meal.webp",
        "assets/web/semi_meal.webp"
    ];

    // Other homepage images
    const secondaryImages = [
        "assets/web/fssai-logo.webp",
        "assets/web/hd_bg7.webp",
        "assets/web/hd_bg10.webp",
        "assets/web/whatsapp.webp",
        "assets/web/pinky.webp",
        "assets/web/devang.webp"
    ];

    // Preload a single image
    function preloadImage(src) {

        return new Promise((resolve) => {

            const img = new Image();

            img.onload = resolve;
            img.onerror = resolve;

            img.src = src;

        });

    }

    // Preload images in controlled batches
    async function preloadBatch(images, batchSize = 3) {

        for (let i = 0; i < images.length; i += batchSize) {

            const batch = images.slice(i, i + batchSize);

            await Promise.all(
                batch.map(src => preloadImage(src))
            );

        }

    }

    // Start preloading
    async function startPreloading() {

        // 1. Homepage hero images first
        await preloadBatch(priorityImages, 4);

        // 2. Meal plan images
        await preloadBatch(mealImages, 3);

        // 3. Secondary homepage images
        await preloadBatch(secondaryImages, 3);

    }

    // Wait until the homepage has loaded
    window.addEventListener("load", () => {

        if ("requestIdleCallback" in window) {

            requestIdleCallback(() => {
                startPreloading();
            });

        } else {

            setTimeout(startPreloading, 1000);

        }

    });

    const WHATSAPP = "919821936866";
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const $ = (s, el = document) => el.querySelector(s);
    const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

    /* Mobile menu */
    const menuBtn = $(".menu-btn");
    const nav = $(".nav");
    function setMenu(open) {
        nav.classList.toggle("open", open);
        menuBtn.setAttribute("aria-expanded", String(open));
    }
    menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
    nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
    window.addEventListener("pageshow", () => setMenu(false));

    /* Reveal on scroll */
    const targets = $$("[data-reveal], .plans");
    if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver(entries => entries.forEach(en => {
            if (!en.isIntersecting) return;
            en.target.classList.add("in");
            io.unobserve(en.target);
        }), { threshold: 0.12 });
        targets.forEach(t => io.observe(t));
    } else {
        targets.forEach(t => t.classList.add("in"));
    }

    /* Count-up numbers */
    $$("[data-count]").forEach(el => {
        if (calm || !("IntersectionObserver" in window)) return;
        const end = Number(el.dataset.count);
        const io = new IntersectionObserver(([en]) => {
            if (!en.isIntersecting) return;
            io.disconnect();
            const start = performance.now();
            (function tick(now) {
                const t = Math.min(Math.max((now - start) / 1400, 0), 1);
                el.textContent = Math.round(end * (1 - Math.pow(1 - t, 3))).toLocaleString("en-IN") + "+";
                if (t < 1) requestAnimationFrame(tick);
            })(start);
        }, { threshold: 0.6 });
        io.observe(el);
    });

    /* Scroll-linked effects: progress line, spinning plate, opening tiffin */
    const header = $(".header");
    const bar = $(".progress");
    const plate = $(".plate-dish");
    const stack = $(".stack");
    let queued = false;
    function onScroll() {
        queued = false;
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - innerHeight;
        header.classList.toggle("scrolled", y > 8);
        bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
        if (calm) return;
        if (plate) plate.style.setProperty("--spin", `${y * 0.08}deg`);
        if (stack) {
            const top = stack.getBoundingClientRect().top;
            const open = Math.min(Math.max((innerHeight * 0.85 - top) / (innerHeight * 0.55), 0), 1);
            stack.style.setProperty("--open", open.toFixed(3));
        }
    }
    const request = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    onScroll();

    /* Hero photo rotation */
    const slides = $$(".plate-dish img");
    if (slides.length > 1 && !calm) {
        let i = 0;
        setInterval(() => {
            slides[i].classList.remove("on");
            i = (i + 1) % slides.length;
            slides[i].classList.add("on");
        }, 4500);
    }

    /* Testimonial arrows */
    const quotes = $(".quotes");
    $$("[data-scroll]").forEach(btn => btn.addEventListener("click", () => {
        const step = quotes.firstElementChild.offsetWidth + 20;
        quotes.scrollBy({ left: step * Number(btn.dataset.scroll), behavior: calm ? "auto" : "smooth" });
    }));

    /* Forms */
    function check(form) {
        let first = null;
        $$("[required]", form).forEach(input => {
            const bad = !input.value.trim();
            input.closest(".field").classList.toggle("invalid", bad);
            input.setAttribute("aria-invalid", String(bad));
            if (bad && !first) first = input;
        });
        return first;
    }
    /* Clear a field's error as soon as it is corrected */
    ["input", "change"].forEach(type => document.addEventListener(type, e => {
        const t = e.target;
        if (t.type === "checkbox") { if (t.checked) $("#mealTypeWarning").hidden = true; return; }
        const field = t.closest && t.closest(".field.invalid");
        if (!field || !t.value.trim()) return;
        field.classList.remove("invalid");
        t.removeAttribute("aria-invalid");
        const form = t.closest("form");
        if (!$(".field.invalid", form)) $$(".error:not(#mealTypeWarning)", form).forEach(x => x.hidden = true);
    }));

    function send(lines) {
        const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
        window.open(url, "_blank", "noopener,noreferrer");
    }

    const enquiry = $("#enquiryForm");

    if (enquiry) {
        enquiry.addEventListener("submit", e => {
            e.preventDefault();

            const error = $(".error[role='alert']", enquiry);
            const first = check(enquiry);

            // Validate meal type separately
            const selectedMealTypes = $$(
                'input[name="mealType"]:checked',
                enquiry
            ).map(input => input.value);

            const mealWarning = $("#mealTypeWarning");

            mealWarning.hidden = selectedMealTypes.length > 0;

            if (first || selectedMealTypes.length === 0) {
                error.hidden = !first;

                if (first) {
                    first.focus();
                } else {
                    $("#mealTypeField").scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });
                }

                return;
            }

            error.hidden = true;

            const v = id => $("#" + id).value.trim();

            const enquiryType = v("enquiryType");

            const message = [
                "New Enquiry - Dhunkee Food & Catering",
                "",
                `Name: ${v("name")}`,
                `Phone: ${v("phone")}`,
                "",
                `Enquiry Type: ${enquiryType}`,
                `Location: ${v("location")}`,
                `Nearby Landmark: ${v("landmark")}`,
                `Required Date: ${v("requiredDate")}`,

                ...(["Catering", "Food on Train"].includes(enquiryType)
                    ? [`Number of People: ${v("peopleCount")}`]
                    : []),

                "",
                `Meal Type: ${selectedMealTypes.join(", ")}`,
                `Meal Preference: ${v("mealPreference")}`,
                "",
                `Additional Requirements: ${
                    v("additionalRequirements") || "None"
                }`
            ];

            send(message);
        });
    }

    const dialog = $("#orderDialog");

    if (dialog) {
        const form = $("#mealOrderForm");
        let meal = "", price = "";

        $$(".order-btn").forEach(btn => btn.addEventListener("click", () => {
            meal = btn.dataset.meal;
            price = btn.dataset.price;

            $("#orderTitle").textContent = meal;
            $("#orderPrice").textContent = `Rs.${price}`;

            dialog.showModal();
        }));

        $(".close", dialog).addEventListener("click", () => dialog.close());

        dialog.addEventListener("click", e => {
            if (e.target === dialog) dialog.close();
        });

        form.addEventListener("submit", e => {
            e.preventDefault();

            const types = $$('input[type="checkbox"]:checked', form)
                .map(c => c.value);

            const first = check(form);

            $("#mealTypeWarning").hidden = types.length > 0;
            $(".error.form-error", form).hidden = !first;

            if (first) {
                first.focus();
                return;
            }

            if (!types.length) {
                $('input[type="checkbox"]', form).focus();
                return;
            }

            // Capture all customer details
            const name = $("#clientName").value.trim();
            const location = $("#clientLocation").value.trim();
            const landmark = $("#landmark").value.trim();
            const mealPreference = $("#mealPreference").value;
            const accompaniment = $("#accompaniment").value;
            const dalPreference = $("#dalPreference").value;

            // Prepare WhatsApp message
            send([
                "Hello Dhunkee Food & Catering,",
                "",
                "I would like to place an order.",
                "",
                `Name: ${name}`,
                `Meal: ${meal}`,
                `Price: Rs.${price}`,
                "",
                `Meal Type: ${types.join(", ")}`,
                `Meal Preference: ${mealPreference}`,
                `Accompaniment: ${accompaniment}`,
                `Dal/Kadhi Preference: ${dalPreference}`,
                "",
                `Delivery Location: ${location}`,
                `Nearby Landmark: ${landmark}`,
                "",
                "Can you provide me with further details?"
            ]);

            form.reset();
            dialog.close();
        });
    }

    const enquiryType = $("#enquiryType");
    const peopleCountField = $("#peopleCountField");
    const peopleCount = $("#peopleCount");

    if (enquiryType && peopleCountField) {
        enquiryType.addEventListener("change", () => {
            const showPeopleCount = ["Catering", "Food on Train"]
                .includes(enquiryType.value);

            peopleCountField.hidden = !showPeopleCount;

            peopleCount.required = showPeopleCount;

            if (!showPeopleCount) {
                peopleCount.value = "";
                peopleCount.classList.remove("invalid");
                peopleCount.removeAttribute("aria-invalid");
            }
        });
    }
})();
