const starterContacts = [
  {
    id: "contact-1",
    name: "mkwm",
    phone: "01012055964",
    email: "mkwm@example.com",
    relationship: "",
    favorite: false,
    emergency: false,
    photo: ""
  }
];

const storageKey = "contacthub-contacts";

let contacts = loadContacts();
let selectedPhoto = "";

const form = document.getElementById("contactForm");
const modal = bootstrap.Modal.getOrCreateInstance(
  document.getElementById("contactModal")
);

function loadContacts() {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved === null ? starterContacts : JSON.parse(saved);
  } catch {
    return starterContacts;
  }
}

function saveContacts() {
  localStorage.setItem(storageKey, JSON.stringify(contacts));
}

function showToast(message, icon = "success") {
  Swal.fire({
    toast: true,
    position: "top-end",
    icon: icon,
    title: message,
    showConfirmButton: false,
    timer: 2200
  });
}

function safeText(value) {
  return String(value || "").replace(/[&<>"']/g, function (character) {
    const replacements = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };

    return replacements[character];
  });
}

function getInitials(name) {
  return name.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(word => word[0] || "")
    .join("")
    .toUpperCase() || "?";
}

function renderContacts() {
  const searchText = document
    .getElementById("searchInput")
    .value.trim()
    .toLowerCase();

  const visibleContacts = contacts.filter(function (contact) {
    const searchableText =
      contact.name + " " + contact.phone + " " + contact.email;

    return searchableText.toLowerCase().includes(searchText);
  });

  const contactList = document.getElementById("contactList");
  contactList.replaceChildren();

  visibleContacts.forEach(function (contact) {
    const column = document.createElement("div");
    column.className = "contact-column";

    const card = document.createElement("article");
    card.className = "contact-card";

    const photo = contact.photo
      ? `<img class="contact-photo" src="${contact.photo}" alt="">`
      : `<span class="contact-photo contact-photo-placeholder">
           <i class="bi bi-person-fill"></i>
         </span>`;

    const phoneForLink = contact.phone.replace(/[^+0-9]/g, "");

    card.innerHTML = `
      <div class="contact-card-main">
        ${photo}

        <div class="contact-info">
          <h2>${safeText(contact.name)}</h2>
          <a href="tel:${safeText(phoneForLink)}">
            <span class="phone-chip">
              <i class="bi bi-telephone-fill"></i>
            </span>
            ${safeText(contact.phone)}
          </a>
        </div>
      </div>

      <div class="contact-card-actions">
        <a class="call-action"
          href="tel:${safeText(phoneForLink)}"
          aria-label="Call contact">
          <i class="bi bi-telephone-fill"></i>
        </a>

        <button class="small-action favorite-action ${
          contact.favorite ? "is-favorite" : ""
        }" type="button" title="Toggle favorite">
          <i class="bi ${
            contact.favorite ? "bi-star-fill" : "bi-star"
          }"></i>
        </button>

        <button class="small-action emergency-action ${
          contact.emergency ? "is-emergency" : ""
        }" type="button" title="Toggle emergency contact">
          <i class="bi ${
            contact.emergency ? "bi-heart-fill" : "bi-heart"
          }"></i>
        </button>

        <a class="small-action"
          href="mailto:${safeText(contact.email)}"
          title="Email contact">
          <i class="bi bi-envelope-fill"></i>
        </a>

        <button class="small-action edit-action"
          type="button" title="Edit contact">
          <i class="bi bi-pencil-fill"></i>
        </button>

        <button class="small-action delete-action"
          type="button" title="Delete contact">
          <i class="bi bi-trash-fill"></i>
        </button>
      </div>
    `;

    card.querySelector(".favorite-action").addEventListener("click", function () {
      toggleFlag(contact.id, "favorite");
    });

    card.querySelector(".emergency-action").addEventListener("click", function () {
      toggleFlag(contact.id, "emergency");
    });

    card.querySelector(".edit-action").addEventListener("click", function () {
      openEditModal(contact.id);
    });

    card.querySelector(".delete-action").addEventListener("click", function () {
      deleteContact(contact.id);
    });

    column.appendChild(card);
    contactList.appendChild(column);
  });

  const favorites = contacts.filter(contact => contact.favorite);
  const emergencies = contacts.filter(contact => contact.emergency);

  document.getElementById("totalCount").textContent = contacts.length;
  document.getElementById("favoriteCount").textContent = favorites.length;
  document.getElementById("emergencyCount").textContent = emergencies.length;

  document.getElementById("contactSummary").textContent =
    "Manage and organize your " + contacts.length +
    (contacts.length === 1 ? " contact" : " contacts");

  document.getElementById("emptyState").classList.toggle(
    "d-none",
    visibleContacts.length > 0
  );

  fillQuickList("favoriteList", favorites, "No favorites yet");
  fillQuickList("emergencyList", emergencies, "No emergency contacts");
}

function fillQuickList(elementId, items, emptyMessage) {
  const list = document.getElementById(elementId);
  list.replaceChildren();

  if (items.length === 0) {
    const empty = document.createElement("div");
    empty.className = "quick-empty";
    empty.textContent = emptyMessage;
    list.appendChild(empty);
    return;
  }

  items.forEach(function (contact) {
    const person = document.createElement("div");
    person.className = "quick-person";

    const avatar = contact.photo
      ? `<img src="${contact.photo}" alt="">`
      : `<span class="mini-placeholder">${
          safeText(getInitials(contact.name))
        }</span>`;

    const phoneForLink = contact.phone.replace(/[^+0-9]/g, "");

    person.innerHTML = `
      ${avatar}
      <div>
        <strong>${safeText(contact.name)}</strong>
        <small>${safeText(contact.phone)}</small>
      </div>
      <a href="tel:${safeText(phoneForLink)}" aria-label="Call contact">
        <i class="bi bi-telephone-fill"></i>
      </a>
    `;

    list.appendChild(person);
  });
}

function showPhoto(photo) {
  const preview = document.getElementById("photoPreview");
  const placeholder = document.getElementById("photoPlaceholder");

  if (photo) {
    preview.src = photo;
    preview.hidden = false;
    placeholder.hidden = true;
  } else {
    preview.removeAttribute("src");
    preview.hidden = true;
    placeholder.hidden = false;
  }
}

function resetForm() {
  form.reset();
  form.classList.remove("was-validated");

  document.getElementById("contactId").value = "";
  document.getElementById("contactPhoto").value = "";

  selectedPhoto = "";
  showPhoto("");
}

function openAddModal() {
  resetForm();

  document.getElementById("modalTitle").textContent = "Add Contact";
  document.getElementById("submitContact").textContent = "Add Contact";

  modal.show();
}

function openEditModal(id) {
  const contact = contacts.find(item => item.id === id);
  if (!contact) return;

  resetForm();

  document.getElementById("contactId").value = contact.id;
  document.getElementById("contactName").value = contact.name;
  document.getElementById("contactPhone").value = contact.phone;
  document.getElementById("contactEmail").value = contact.email;
  document.getElementById("contactRelationship").value =
    contact.relationship || "";

  document.getElementById("contactFavorite").checked = contact.favorite;
  document.getElementById("contactEmergency").checked = contact.emergency;

  selectedPhoto = contact.photo || "";
  showPhoto(selectedPhoto);

  document.getElementById("modalTitle").textContent = "Edit Contact";
  document.getElementById("submitContact").textContent = "Save Changes";

  modal.show();
}

function resizePhoto(file) {
  return new Promise(function (resolve, reject) {
    const reader = new FileReader();

    reader.onload = function () {
      const image = new Image();

      image.onload = function () {
        const maxSize = 360;
        const scale = Math.min(
          1,
          maxSize / Math.max(image.width, image.height)
        );

        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);

        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };

      image.onerror = reject;
      image.src = reader.result;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

document.getElementById("contactPhoto").addEventListener(
  "change",
  async function () {
    const file = this.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      this.value = "";
      showToast("Choose an image file", "error");
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      this.value = "";
      showToast("Choose an image smaller than 8 MB", "error");
      return;
    }

    try {
      selectedPhoto = await resizePhoto(file);
      showPhoto(selectedPhoto);
    } catch {
      showToast("Couldn't read that image", "error");
    }
  }
);

form.addEventListener("submit", function (event) {
  event.preventDefault();
  form.classList.add("was-validated");

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const id = document.getElementById("contactId").value;

  const contact = {
    id: id || String(Date.now()),
    name: document.getElementById("contactName").value.trim(),
    phone: document.getElementById("contactPhone").value.trim(),
    email: document.getElementById("contactEmail").value.trim(),
    relationship: document.getElementById("contactRelationship").value.trim(),
    favorite: document.getElementById("contactFavorite").checked,
    emergency: document.getElementById("contactEmergency").checked,
    photo: selectedPhoto
  };

  if (id) {
    const index = contacts.findIndex(item => item.id === id);
    contacts[index] = contact;
  } else {
    contacts.unshift(contact);
  }

  saveContacts();
  renderContacts();
  modal.hide();

  showToast(id ? "Contact updated" : "Contact added");
});

function toggleFlag(id, flagName) {
  const contact = contacts.find(item => item.id === id);
  if (!contact) return;

  contact[flagName] = !contact[flagName];

  saveContacts();
  renderContacts();

  showToast(
    contact[flagName] ? "Added" : "Removed"
  );
}

async function deleteContact(id) {
  const contact = contacts.find(item => item.id === id);
  if (!contact) return;

  const answer = await Swal.fire({
    title: "Delete this contact?",
    text: contact.name + " will be removed.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Delete",
    cancelButtonText: "Cancel"
  });

  if (!answer.isConfirmed) return;

  contacts = contacts.filter(item => item.id !== id);

  saveContacts();
  renderContacts();
  showToast("Contact deleted");
}

document.getElementById("openAdd")
  .addEventListener("click", openAddModal);

document.getElementById("emptyAdd")
  .addEventListener("click", openAddModal);

document.getElementById("searchInput")
  .addEventListener("input", renderContacts);

document.getElementById("notificationsButton")
  .addEventListener("click", function () {
    showToast("You're all caught up", "info");
  });

document.getElementById("settingsButton")
  .addEventListener("click", function () {
    Swal.fire({
      title: "ContactHub",
      text: "Contacts are saved in this browser.",
      icon: "info"
    });
  });

renderContacts();