
const D = DATA;
const $ = selector => document.querySelector(selector);

const esc = value =>
  String(value ?? "").replace(/[&<>"']/g, char =>
    `&#${char.charCodeAt(0)};`
  );

const url = value =>
  /^\s*(javascript|data):/i.test(value) ? "#" : esc(value);

const ext = (value, label) =>
  value
    ? `<a href="${url(value)}" target="_blank" rel="noopener noreferrer">${label}</a>`
    : "";

const img = (source, alt) =>
  source
    ? `<img src="${url(source)}" alt="${esc(alt)}" loading="lazy">`
    : "";

const IDS = [
  "home",
  "about",
  "skills",
  "education",
  "experience",
  "projects",
  "achievements",
  "certificates",
  "activities",
  "insights",
  "goals",
  "contact"
];

const cap = value =>
  value.charAt(0).toUpperCase() + value.slice(1);

const empty = message =>
  `<p class="empty">${message}</p>`;

const rows = (list, message) =>
  list.length
    ? list.map(item => `
        <article class="row">
          <div>
            <h3>${esc(item.title)}</h3>
            <small>${esc(item.meta)}</small>
          </div>
          <div>
            <p>${esc(item.text)}</p>
            ${item.image && !item.category ? img(item.image, item.title) : ""}
            ${
              item.category && item.image
                ? `<button class="link" data-img="${esc(item.image)}" data-t="${esc(item.title)}">View certificate</button>`
                : ""
            }
            ${ext(item.link, "Open document")}
          </div>
        </article>
      `).join("")
    : empty(message);

const tiles = (list, type, message) =>
  list.length
    ? `<div class="gallery">
        ${list.map(item => `
          <a class="tile"
             href="#${type}/${encodeURIComponent(item.id)}"
             data-cat="${esc(item.category)}">
            ${img(item.image, item.title)}
            <h3>${esc(item.title)}</h3>
            <small>${esc(item.category)}</small>
            <p>${esc(item.summary)}</p>
          </a>
        `).join("")}
      </div>`
    : empty(message);

const filters = list =>
  list.length
    ? `<div class="filters">
        ${["All", ...new Set(list.map(item => item.category))]
          .map((category, index) => `
            <button
              data-f="${esc(category)}"
              aria-pressed="${!index}">
              ${esc(category)}
            </button>
          `).join("")}
      </div>`
    : "";

const section = (id, title, body) =>
  `<section id="${id}">
    <h2>${title}</h2>
    <div>${body}</div>
  </section>`;

const socials = () =>
  Object.entries(D.socials)
    .map(([name, value]) => ext(value, name))
    .filter(Boolean)
    .join(" ");

function home() {
  return `
    <div id="home" class="hero">
      <div>
        <p class="who">${esc(D.name)}</p>
        <h1>${esc(D.headline)}</h1>
        <p class="lead">${esc(D.intro)}</p>
        <p class="actions">
          <a class="btn solid" href="#projects">Explore my work</a>
          <a class="btn" href="#about">About me</a>
          ${
            D.cv
              ? `<a class="btn" href="${url(D.cv)}" download>Download CV</a>`
              : ""
          }
        </p>
      </div>
      <figure>
        ${
          D.photo
            ? `<img src="${url(D.photo)}" alt="Portrait of ${esc(D.name)}">`
            : "<span>Your photo here</span>"
        }
      </figure>
    </div>

    ${section(
      "about",
      "About",
      `
        <p class="story">${esc(D.about.story)}</p>
        <dl>
          ${Object.entries({
            "Preferred name": D.preferredName,
            ...D.about.facts
          }).map(([key, value]) => `
            <div>
              <dt>${esc(key)}</dt>
              <dd>${esc(value)}</dd>
            </div>
          `).join("")}
        </dl>
      `
    )}

    ${section("skills", "Skills", rows(D.skills, "Skills will be listed here."))}
    ${section("education", "Education", rows(D.education, "Education history coming soon."))}
    ${section("experience", "Focus Areas", rows(D.experience, "No focus areas listed yet."))}
    ${section("projects", "Projects", filters(D.projects) + tiles(D.projects, "project", "The first project is on its way."))}
    ${section("achievements", "Achievements", rows(D.achievements, "No achievements listed yet."))}
    ${section("certificates", "Certificates", rows(D.certificates.map(certificate => ({
      ...certificate,
      text: certificate.category
    })), "No certificates added yet."))}
    ${section("activities", "Activities", rows(D.activities, "Activities will appear here."))}
    ${section("insights", "Insights", tiles(D.insights, "insight", "No articles published yet."))}
    ${section("goals", "Goals", rows(D.goals, ""))}

    ${section(
      "contact",
      "Contact",
      `
        <p class="story">Have a question or an idea? Send a message.</p>
        <p>
          ${
            D.email
              ? `<a href="mailto:${esc(D.email)}">${esc(D.email)}</a><br>`
              : ""
          }
          ${esc(D.location)} ${socials()}
        </p>

        <form id="form">
          ${["name", "email", "subject"].map(field => `
            <label>
              ${cap(field)}
              <input
                name="${field}"
                type="${field === "email" ? "email" : "text"}"
                required
                maxlength="120">
            </label>
          `).join("")}

          <label>
            Message
            <textarea
              name="message"
              rows="5"
              required
              minlength="10"
              maxlength="3000"></textarea>
          </label>

          <input
            type="checkbox"
            name="botcheck"
            class="trap"
            tabindex="-1"
            aria-hidden="true">

          <small>
            Your details are sent through Web3Forms (or your email app)
            only so I can reply.
          </small>

          <button class="btn solid">Send message</button>
          <p role="status" id="status"></p>
        </form>
      `
    )}
  `;
}

function detail(type, id) {
  const collection =
    type === "project" ? D.projects : D.insights;

  const item = collection.find(
    entry => encodeURIComponent(entry.id) === id
  );

  if (!item) return notFound();

  const back =
    type === "project" ? "projects" : "insights";

  let body = "";

  if (type === "project") {
    body =
      Object.entries(item.details || {})
        .filter(([, value]) => value)
        .map(([key, value]) => `
          <h2>${esc(key)}</h2>
          <p>${esc(value)}</p>
        `).join("")
      +
      (item.gallery || [])
        .map(source => img(source, item.title))
        .join("")
      +
      `<p class="actions">
        ${ext(item.demo, "Live demo")}
        ${ext(item.source, "Source code")}
      </p>`;
  } else {
    const paragraphs = item.body || [];

    const related = D.insights.filter(
      entry =>
        entry !== item &&
        entry.category === item.category
    );

    body =
      `<small>
        ${esc(item.date)},
        ${Math.max(
          1,
          Math.ceil(
            paragraphs.join(" ").split(/\s+/).length / 200
          )
        )} min read
      </small>`
      +
      paragraphs.map(paragraph =>
        `<p>${esc(paragraph)}</p>`
      ).join("")
      +
      (
        related.length
          ? "<h2>Related articles</h2>" +
            tiles(related, "insight", "")
          : ""
      );
  }

  return `
    <article class="detail">
      <a href="#${back}">Back to ${back}</a>
      <h1>${esc(item.title)}</h1>
      <p class="lead">${esc(item.summary)}</p>
      ${img(item.image, item.title)}
      ${body}
    </article>
  `;
}

const notFound = () => `
  <article class="detail">
    <h1>Page not found</h1>
    <p>This page doesn’t exist.</p>
    <a class="btn" href="#home">Back to home</a>
  </article>
`;

let onHome = false;
let spy;

function route() {
  const hash = location.hash.slice(1) || "home";
  const [type, id] = hash.split("/");

  $("#nav").classList.remove("open");
  $("#menu").setAttribute("aria-expanded", "false");

  if (hash === "main") return;

  if (IDS.includes(hash)) {
    if (!onHome) {
      $("#main").innerHTML = home();
      onHome = true;
      watch();
    }

    document.getElementById(hash).scrollIntoView();

    document.title = `${D.name} | Portfolio`;
  } else {
    onHome = false;
    spy?.disconnect();

    $("#main").innerHTML =
      id ? detail(type, id) : notFound();

    window.scrollTo(0, 0);

    document.title =
      `${$("#main h1")?.textContent || "Portfolio"} | ${D.name}`;
  }
}

function watch() {
  spy?.disconnect();

  spy = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        document.querySelectorAll("nav a").forEach(link => {
          link.classList.toggle(
            "on",
            link.hash === "#" + entry.target.id
          );
        });
      });
    },
    {
      rootMargin: "-30% 0px -65%"
    }
  );

  IDS.forEach(id => {
    const element = document.getElementById(id);
    if (element) spy.observe(element);
  });
}

document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.id === "menu") {
    const isOpen = $("#nav").classList.toggle("open");
    button.setAttribute("aria-expanded", String(isOpen));
  }

  if (button.id === "theme") {
    theme(document.documentElement.dataset.theme !== "dark");
  }

  if (button.dataset.f) {
    document.querySelectorAll("[data-f]").forEach(element => {
      element.setAttribute(
        "aria-pressed",
        String(element === button)
      );
    });

    document.querySelectorAll("#projects .tile").forEach(tile => {
      tile.hidden =
        button.dataset.f !== "All" &&
        tile.dataset.cat !== button.dataset.f;
    });
  }

  if (button.dataset.img) {
    const preview = $("#preview");

    $("#preview img").src = button.dataset.img;
    $("#preview img").alt = button.dataset.t;
    $("#preview p").textContent = button.dataset.t;

    preview.showModal();
  }
});

document.addEventListener("submit", async event => {
  const form = event.target;

  if (form.id !== "form") return;

  event.preventDefault();

  const values = Object.fromEntries(new FormData(form));
  const status = $("#status");
  const button = form.querySelector("button");

  if (values.botcheck) return;

  if (!D.formKey) {
    if (!D.email) {
      status.textContent = "The contact form isn’t set up yet.";
      return;
    }

    const subject = encodeURIComponent(values.subject);
    const body = encodeURIComponent(
      values.message +
      "\n\n" +
      values.name +
      " (" +
      values.email +
      ")"
    );

    status.textContent =
      "Opening your email app. Press send there to finish.";

    window.location.href =
      `mailto:${D.email}?subject=${subject}&body=${body}`;

    return;
  }

  button.disabled = true;
  status.textContent = "Sending…";

  try {
    const response = await fetch(
      "https://api.web3forms.com/submit",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...values,
          access_key: D.formKey
        })
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error("Message submission failed.");
    }

    form.reset();
    status.textContent = "Message sent. Thank you!";
  } catch (error) {
    status.textContent =
      "Message not sent. Check your connection and try again.";
  } finally {
    button.disabled = false;
  }
});

function theme(dark) {
  document.documentElement.dataset.theme =
    dark ? "dark" : "light";

  $("#theme").textContent =
    dark ? "Light" : "Dark";

  try {
    localStorage.setItem(
      "theme",
      dark ? "dark" : "light"
    );
  } catch (error) {
    // Theme preference remains available for this page session.
  }
}

let savedTheme = null;

try {
  savedTheme = localStorage.getItem("theme");
} catch (error) {
  savedTheme = null;
}

theme(
  savedTheme
    ? savedTheme === "dark"
    : window.matchMedia("(prefers-color-scheme: dark)").matches
);

$(".brand").textContent = D.name;

$("#nav").innerHTML = IDS.map(id =>
  `<a href="#${id}">${cap(id)}</a>`
).join("");

$("footer").innerHTML = `
  <div>
    <strong>${esc(D.name)}</strong>
    <p>${esc(D.tagline)}</p>
  </div>

  <nav aria-label="Footer">
    ${IDS.slice(1).map(id =>
      `<a href="#${id}">${cap(id)}</a>`
    ).join(" ")}
    ${socials()}
  </nav>

  <p>
    © ${new Date().getFullYear()}
    <a href="#home">Back to top</a>
  </p>
`;

window.addEventListener("hashchange", route);

route();
