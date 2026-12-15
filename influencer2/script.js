(function () {
  "use strict";

  var config = window.SITE_CONFIG || {};
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** "company.name" のようなパスで設定値を取得 */
  function get(path) {
    return path.split(".").reduce(function (obj, key) {
      return obj && obj[key] !== undefined ? obj[key] : undefined;
    }, config);
  }

  /* ----------------------------------------------------------
     設定値の反映
     ---------------------------------------------------------- */
  function applyConfig() {
    document.querySelectorAll("[data-config]").forEach(function (el) {
      var value = get(el.getAttribute("data-config"));
      if (typeof value === "string" && value.trim() !== "") {
        el.textContent = value;
      } else if (el.hasAttribute("data-fallback")) {
        el.textContent = el.getAttribute("data-fallback");
      }
    });

    // 値が空の任意項目は行ごと非表示
    document.querySelectorAll("[data-optional]").forEach(function (el) {
      var value = get(el.getAttribute("data-optional"));
      el.hidden = !(typeof value === "string" && value.trim() !== "");
    });

    // リンク（未設定の場合は無効表示）
    document.querySelectorAll("[data-link]").forEach(function (el) {
      var url = get("links." + el.getAttribute("data-link"));
      if (url) {
        el.setAttribute("href", url);
      } else {
        el.removeAttribute("href");
        el.setAttribute("aria-disabled", "true");
        el.setAttribute("title", "準備中");
      }
    });

    // 報酬表示
    document.querySelectorAll("[data-reward]").forEach(function (el) {
      var r = get("rewards." + el.getAttribute("data-reward"));
      if (!r) return;
      el.textContent = r.amount && r.amount.trim() ? r.amount : r.fallback || el.textContent;
    });

    // LINE ボタン
    var lineUrl = get("links.line");
    var lineBtn = document.getElementById("cta-line");
    if (lineBtn && lineUrl) {
      lineBtn.href = lineUrl;
      lineBtn.hidden = false;
    }

    // 年
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* ----------------------------------------------------------
     画像（設定がなければプレースホルダー）
     ---------------------------------------------------------- */
  function renderImages() {
    document.querySelectorAll("[data-image]").forEach(function (box) {
      var key = box.getAttribute("data-image");
      var img = get("images." + key) || {};
      box.textContent = "";
      if (img.src) {
        var el = document.createElement("img");
        el.src = img.src;
        el.alt = img.alt || "";
        el.decoding = "async";
        if (box.getAttribute("data-eager") === "true") {
          el.setAttribute("fetchpriority", "high");
        } else {
          el.loading = "lazy";
        }
        box.appendChild(el);
      } else {
        var ph = document.createElement("div");
        ph.className = "media__ph";
        ph.setAttribute("aria-hidden", "true");
        ph.innerHTML = '<svg class="icon"><use href="#i-image"/></svg>';
        box.appendChild(ph);
      }
    });
  }

  /* ----------------------------------------------------------
     掲載媒体（ロゴが未設定ならプレースホルダー）
     ---------------------------------------------------------- */
  function renderPlatforms() {
    var section = document.getElementById("platforms");
    var grid = document.getElementById("platform-grid");
    var platforms = (get("platforms") || []).filter(function (p) { return p && p.name; });
    if (!section || !grid || !platforms.length) return;

    platforms.forEach(function (p) {
      var item = document.createElement("li");
      var frame = document.createElement("div");
      frame.className = "platform__logo";
      if (p.logo) {
        var img = document.createElement("img");
        img.src = p.logo;
        img.alt = ""; // 直下に媒体名を表示するため装飾扱い
        img.decoding = "async";
        img.loading = "lazy";
        frame.appendChild(img);
      } else {
        frame.classList.add("is-empty");
        frame.setAttribute("aria-hidden", "true");
        frame.innerHTML = '<svg class="icon"><use href="#i-image"/></svg>';
      }
      var name = document.createElement("p");
      name.className = "platform__name";
      name.textContent = p.name;
      item.appendChild(frame);
      item.appendChild(name);
      grid.appendChild(item);
    });
    section.hidden = false;

    var names = platforms.map(function (p) { return p.name; }).join("、");
    document.querySelectorAll("[data-platform-names]").forEach(function (el) {
      el.textContent = el.getAttribute("data-platform-names").replace("{names}", names);
    });
  }

  /* ----------------------------------------------------------
     ヘッダー・ナビゲーション
     ---------------------------------------------------------- */
  function initHeader() {
    var header = document.querySelector(".header");
    var btn = document.querySelector(".menu-btn");
    var nav = document.getElementById("global-nav");

    function onScroll() {
      header.classList.toggle("is-scrolled", window.scrollY > 4);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    function setOpen(open) {
      nav.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
      btn.querySelector("use").setAttribute("href", open ? "#i-x" : "#i-menu");
    }

    btn.addEventListener("click", function () {
      setOpen(nav.hidden);
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !nav.hidden) {
        setOpen(false);
        btn.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (!nav.hidden && !header.contains(e.target)) setOpen(false);
    });
  }

  /* ----------------------------------------------------------
     スクロール時のフェードイン
     ---------------------------------------------------------- */
  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    items.forEach(function (el) { io.observe(el); });
  }

  /* ----------------------------------------------------------
     固定CTA：応募フォーム表示中は隠す
     ---------------------------------------------------------- */
  function initFixedCta() {
    var cta = document.getElementById("fixed-cta");
    var target = document.getElementById("apply");
    if (!cta || !target || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      var visible = entries[0].isIntersecting;
      cta.classList.toggle("is-hidden", visible);
      cta.setAttribute("aria-hidden", String(visible));
      cta.querySelectorAll("a").forEach(function (a) {
        if (visible) a.setAttribute("tabindex", "-1");
        else a.removeAttribute("tabindex");
      });
    }, { threshold: 0.05 });
    io.observe(target);
  }

  /* ----------------------------------------------------------
     応募フォーム
     ---------------------------------------------------------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function initForm() {
    var form = document.getElementById("apply-form");
    if (!form) return;
    var summary = document.getElementById("form-summary");
    var status = document.getElementById("form-status");
    var done = document.getElementById("form-done");
    var submitBtn = document.getElementById("submit-btn");
    var attempted = false;

    var rules = [
      {
        name: "name",
        check: function (v) {
          if (!v) return "お名前または活動名を入力してください。";
          if (v.length > 50) return "50文字以内で入力してください。";
        },
      },
      {
        name: "email",
        check: function (v) {
          if (!v) return "メールアドレスを入力してください。";
          if (!EMAIL_RE.test(v)) return "メールアドレスの形式が正しくありません（例：name@example.com）。";
        },
      },
      {
        name: "sns",
        check: function (v) {
          if (!v) return;
          if (!/^https?:\/\/[^\s]+\.[^\s]+$/.test(v)) return "URLは「https://」から始まる形式で入力してください。";
        },
      },
      {
        name: "message",
        check: function (v) {
          if (v.length > 1000) return "1000文字以内で入力してください（現在 " + v.length + " 文字）。";
        },
      },
    ];

    var consentNames = ["agreeAge", "agreeService", "agreePrivacy"];
    var consentErr = document.getElementById("f-agree-err");

    function setError(input, errEl, msg) {
      if (msg) {
        input.setAttribute("aria-invalid", "true");
        errEl.textContent = msg;
      } else {
        input.removeAttribute("aria-invalid");
        errEl.textContent = "";
      }
    }

    function validateField(rule) {
      var input = form.elements[rule.name];
      var msg = rule.check(input.value.trim());
      setError(input, document.getElementById(input.id + "-err"), msg);
      return msg ? { el: input, msg: msg } : null;
    }

    function validateConsent() {
      var missing = consentNames.filter(function (n) { return !form.elements[n].checked; });
      consentNames.forEach(function (n) {
        var input = form.elements[n];
        if (missing.indexOf(n) >= 0) input.setAttribute("aria-invalid", "true");
        else input.removeAttribute("aria-invalid");
      });
      if (missing.length) {
        var msg = "ご確認事項のすべてにチェックを入れてください。";
        consentErr.textContent = msg;
        return { el: form.elements[missing[0]], msg: msg };
      }
      consentErr.textContent = "";
      return null;
    }

    function validateAll() {
      var errors = rules.map(validateField).filter(Boolean);
      var c = validateConsent();
      if (c) errors.push(c);
      return errors;
    }

    // 一度送信を試みた後は、入力ごとに再検証
    rules.forEach(function (rule) {
      var input = form.elements[rule.name];
      input.addEventListener("blur", function () {
        if (attempted || input.value.trim()) validateField(rule);
      });
      input.addEventListener("input", function () {
        if (attempted) validateField(rule);
      });
    });
    consentNames.forEach(function (n) {
      form.elements[n].addEventListener("change", function () {
        if (attempted) validateConsent();
      });
    });

    function showStatus(html, isError) {
      status.innerHTML = html;
      status.classList.toggle("is-error", !!isError);
      status.hidden = false;
    }

    function collect() {
      var genres = Array.prototype.slice
        .call(form.querySelectorAll('input[name="genre"]:checked'))
        .map(function (el) { return el.value; });
      var face = form.querySelector('input[name="face"]:checked');
      return {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        sns: form.elements.sns.value.trim(),
        genres: genres,
        face: face ? face.value : "",
        message: form.elements.message.value.trim(),
        agreements: {
          age18OrOver: form.elements.agreeAge.checked,
          understandsService: form.elements.agreeService.checked,
          privacyPolicy: form.elements.agreePrivacy.checked,
        },
      };
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      attempted = true;
      status.hidden = true;

      var errors = validateAll();
      if (errors.length) {
        summary.innerHTML = "<p>入力内容に " + errors.length + " 件の不備があります。ご確認ください。</p>";
        summary.hidden = false;
        errors[0].el.focus();
        return;
      }
      summary.hidden = true;

      // スパム（ボット）判定：隠し項目に入力があれば送信しない
      if (form.elements.website.value) return;

      var endpoint = get("form.endpoint");
      if (!endpoint) {
        // バックエンド未接続：送信成功を偽装しない
        var email = get("contact.email");
        var mailHtml = email
          ? '<br />お急ぎの場合は <a class="text-link" href="mailto:' + escapeHtml(email) + '">' +
            escapeHtml(email) + "</a> までご連絡ください。"
          : "";
        showStatus(
          "<strong>現在、フォームの送信機能は準備中です。</strong><br />入力内容は送信されていません。" + mailHtml,
          true
        );
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "送信中…";

      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(collect()),
      })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          form.reset();
          form.hidden = true;
          done.hidden = false;
          done.focus();
        })
        .catch(function () {
          showStatus("送信に失敗しました。入力内容は送信されていません。時間をおいて再度お試しください。", true);
        })
        .finally(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = "応募・相談する";
        });
    });
  }

  applyConfig();
  renderImages();
  renderPlatforms();
  initHeader();
  initReveal();
  initFixedCta();
  initForm();
})();
