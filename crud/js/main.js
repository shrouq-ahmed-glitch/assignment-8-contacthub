
let fullNameInput = document.getElementById("fullName");
let phoneInput = document.getElementById("phoneNumber");
let emailInput = document.getElementById("emailAddress");
let addressInput = document.getElementById("address");
let groupInput = document.getElementById("group");
let notesInput = document.getElementById("notes");
let favoriteInput = document.getElementById("isFavorite");
let emergencyInput = document.getElementById("isEmergency");
let photoInput = document.getElementById("photoInput");
let saveBtn = document.getElementById("saveContactBtn");
let updateBtn = document.getElementById("updateContactBtn");
let contactForm = document.getElementById("contactForm");
let searchInput = document.getElementById("searchInput");
let rowData = document.getElementById("rowData");
let favoritesList = document.getElementById("favoritesList");
let emergencyList = document.getElementById("emergencyList");
let totalContacts = document.getElementById("totalContacts");
let favoritesCount = document.getElementById("favoritesCount");
let emergencyCount = document.getElementById("emergencyCount");
let contactsCount = document.getElementById("contactsCount");
let modalElement = document.getElementById("addContactModal");
let contactModal = new bootstrap.Modal(modalElement);
let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
let currentEditId = null;
let selectedPhoto = "";




function saveToLocalStorage() {
    localStorage.setItem("contacts", JSON.stringify(contacts));
}



function clearForm() {

    contactForm.reset();

    selectedPhoto = "";

    currentEditId = null;

    let preview = document.querySelector(".contact-photo-preview");

    preview.innerHTML = `<i class="fas fa-user"></i>`;

    saveBtn.classList.remove("d-none");
    updateBtn.classList.add("d-none");

    document.getElementById("addContactModalLabel").innerText =
        "Add New Contact";
}




function getContactData() {

    let contact = {

        id: currentEditId || Date.now(),

        name: fullNameInput.value.trim(),

        phone: phoneInput.value.trim(),

        email: emailInput.value.trim(),

        address: addressInput.value.trim(),

        group: groupInput.value,

        notes: notesInput.value.trim(),

        favorite: favoriteInput.checked,

        emergency: emergencyInput.checked,

        photo: selectedPhoto

    };

    return contact;
}




function validateContact() {

    let name = fullNameInput.value.trim();
    let phone = phoneInput.value.trim();
    let email = emailInput.value.trim();

    if (name.length < 2) {

        Swal.fire({
            icon: "warning",
            title: "Invalid Name",
            text: "Name must contain at least 2 characters"
        });

        return false;
    }

    let phoneRegex = /^[0-9+\-\s()]{7,20}$/;

    if (!phoneRegex.test(phone)) {

        Swal.fire({
            icon: "warning",
            title: "Invalid Phone",
            text: "Please enter a valid phone number"
        });

        return false;
    }

    if (email !== "") {

        let emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {

            Swal.fire({
                icon: "warning",
                title: "Invalid Email",
                text: "Please enter a valid email address"
            });

            return false;
        }
    }

    let duplicatePhone = contacts.find(function (contact) {

        return contact.phone === phone &&
            contact.id !== currentEditId;

    });

    if (duplicatePhone) {

        Swal.fire({
            icon: "warning",
            title: "Phone Already Exists",
            text: "This phone number is already saved"
        });

        return false;
    }

    return true;
}




function addContact() {

    if (!contactForm.checkValidity()) {

        contactForm.reportValidity();

        return;
    }

    if (!validateContact()) {
        return;
    }

    let newContact = getContactData();

    contacts.push(newContact);

    saveToLocalStorage();

    displayContacts();

    clearForm();

    contactModal.hide();

    Swal.fire({
        icon: "success",
        title: "Contact Added!",
        text: "Contact has been added successfully",
        timer: 1800,
        showConfirmButton: false
    });

}




function displayContacts(list = contacts) {

    rowData.innerHTML = "";

    if (list.length === 0) {

        rowData.innerHTML = `
            <div class="col-12">
                <div class="empty-state">
                    No contacts found
                </div>
            </div>
        `;

    }

    for (let i = 0; i < list.length; i++) {

        let contact = list[i];

        let initials = contact.name
            .split(" ")
            .filter(word => word.length > 0)
            .map(word => word[0])
            .slice(0, 2)
            .join("")
            .toUpperCase();

        let avatar = contact.photo
            ? `<img src="${contact.photo}" alt="${escapeHTML(contact.name)}">`
            : initials;

        let emailHTML = contact.email
            ? `
                <div class="contact-detail email">
                    <i class="fas fa-envelope"></i>
                    <span>${escapeHTML(contact.email)}</span>
                </div>
            `
            : "";

        let addressHTML = contact.address
            ? `
                <div class="contact-detail address">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${escapeHTML(contact.address)}</span>
                </div>
            `
            : "";

        let groupHTML = contact.group
            ? `<span class="tag ${contact.group}">
                ${escapeHTML(contact.group)}
               </span>`
            : "";

        let emergencyHTML = contact.emergency
            ? `
                <span class="tag emergency">
                    <i class="fas fa-heartbeat"></i>
                    Emergency
                </span>
            `
            : "";

        let favoriteClass = contact.favorite ? "active" : "";
        let emergencyClass = contact.emergency ? "active" : "";

        let favoriteIcon = contact.favorite
            ? "fas fa-star"
            : "far fa-star";

        let emergencyIcon = contact.emergency
            ? "fas fa-heart"
            : "far fa-heart";

        let emailButton = contact.email
            ? `
                <a class="contact-action email"
                   title="Email"
                   href="mailto:${encodeURIComponent(contact.email)}">
                    <i class="fas fa-envelope"></i>
                </a>
            `
            : "";

        rowData.innerHTML += `

            <div class="col-md-6">

                <div class="contact-card">

                    <div class="contact-header">

                        <div class="contact-avatar ${favoriteClass} ${emergencyClass}">
                            ${avatar}
                        </div>

                        <div class="contact-info">
                            <h4>${escapeHTML(contact.name)}</h4>
                        </div>

                    </div>

                    <div class="contact-details">

                        <div class="contact-detail phone">
                            <i class="fas fa-phone"></i>
                            <span>${escapeHTML(contact.phone)}</span>
                        </div>

                        ${emailHTML}

                        ${addressHTML}

                    </div>

                    <div class="contact-tags">

                        ${groupHTML}

                        ${emergencyHTML}

                    </div>

                    <div class="contact-actions">

                        <a class="contact-action call"
                           title="Call"
                           href="tel:${encodeURIComponent(contact.phone)}">

                            <i class="fas fa-phone"></i>

                        </a>

                        ${emailButton}

                        <button class="contact-action favorite ${favoriteClass}"
                                title="Favorite"
                                onclick="toggleFavorite(${contact.id})">

                            <i class="${favoriteIcon}"></i>

                        </button>

                        <button class="contact-action emergency ${emergencyClass}"
                                title="Emergency"
                                onclick="toggleEmergency(${contact.id})">

                            <i class="${emergencyIcon}"></i>

                        </button>

                        <button class="contact-action"
                                title="Edit"
                                onclick="editContact(${contact.id})">

                            <i class="fas fa-edit"></i>

                        </button>

                        <button class="contact-action delete"
                                title="Delete"
                                onclick="deleteContact(${contact.id})">

                            <i class="fas fa-trash"></i>

                        </button>

                    </div>

                </div>

            </div>

        `;

    }

    updateDashboard();

    displayFavorites();

    displayEmergency();

}




function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function (character) {

        let characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];

    });

}



function updateDashboard() {

    totalContacts.innerText = contacts.length;

    let favoriteContacts = contacts.filter(function (contact) {

        return contact.favorite === true;

    });

    let emergencyContacts = contacts.filter(function (contact) {

        return contact.emergency === true;

    });

    favoritesCount.innerText = favoriteContacts.length;

    emergencyCount.innerText = emergencyContacts.length;

    contactsCount.innerText = contacts.length;

}




function displayFavorites() {

    favoritesList.innerHTML = "";

    let favoriteContacts = contacts.filter(function (contact) {

        return contact.favorite === true;

    });

    if (favoriteContacts.length === 0) {

        favoritesList.innerHTML = `
            <div class="empty-state">
                No favorite contacts
            </div>
        `;

        return;
    }

    for (let i = 0; i < favoriteContacts.length; i++) {

        let contact = favoriteContacts[i];

        let initials = contact.name
            .split(" ")
            .filter(word => word.length > 0)
            .map(word => word[0])
            .slice(0, 2)
            .join("")
            .toUpperCase();

        let avatar = contact.photo
            ? `<img src="${contact.photo}" alt="${escapeHTML(contact.name)}">`
            : initials;

        favoritesList.innerHTML += `

            <div class="sidebar-contact-card">

                <div class="sidebar-contact-avatar"
                     style="background: #3b82f6">

                    ${avatar}

                </div>

                <div class="sidebar-contact-info">

                    <h5>${escapeHTML(contact.name)}</h5>

                    <p>${escapeHTML(contact.phone)}</p>

                </div>

                <a href="tel:${encodeURIComponent(contact.phone)}"
                   class="sidebar-call-btn favorites-call">

                    <i class="fas fa-phone"></i>

                </a>

            </div>

        `;

    }

}




function displayEmergency() {

    emergencyList.innerHTML = "";

    let emergencyContacts = contacts.filter(function (contact) {

        return contact.emergency === true;

    });

    if (emergencyContacts.length === 0) {

        emergencyList.innerHTML = `
            <div class="empty-state">
                No emergency contacts
            </div>
        `;

        return;
    }

    for (let i = 0; i < emergencyContacts.length; i++) {

        let contact = emergencyContacts[i];

        let initials = contact.name
            .split(" ")
            .filter(word => word.length > 0)
            .map(word => word[0])
            .slice(0, 2)
            .join("")
            .toUpperCase();

        let avatar = contact.photo
            ? `<img src="${contact.photo}" alt="${escapeHTML(contact.name)}">`
            : initials;

        emergencyList.innerHTML += `

            <div class="sidebar-contact-card">

                <div class="sidebar-contact-avatar"
                     style="background: #ef4444">

                    ${avatar}

                </div>

                <div class="sidebar-contact-info">

                    <h5>${escapeHTML(contact.name)}</h5>

                    <p>${escapeHTML(contact.phone)}</p>

                </div>

                <a href="tel:${encodeURIComponent(contact.phone)}"
                   class="sidebar-call-btn emergency-call">

                    <i class="fas fa-phone"></i>

                </a>

            </div>

        `;

    }

}




function toggleFavorite(id) {

    let contact = contacts.find(function (contact) {

        return contact.id === id;

    });

    if (contact) {

        contact.favorite = !contact.favorite;

        saveToLocalStorage();

        displayContacts();

    }

}




function toggleEmergency(id) {

    let contact = contacts.find(function (contact) {

        return contact.id === id;

    });

    if (contact) {

        contact.emergency = !contact.emergency;

        saveToLocalStorage();

        displayContacts();

    }

}




function deleteContact(id) {

    let contact = contacts.find(function (contact) {

        return contact.id === id;

    });

    if (!contact) return;

    Swal.fire({

        title: "Are you sure?",

        text: `Delete ${contact.name}?`,

        icon: "warning",

        showCancelButton: true,

        confirmButtonColor: "#ef4444",

        cancelButtonColor: "#718096",

        confirmButtonText: "Yes, delete it!"

    }).then(function (result) {

        if (result.isConfirmed) {

            contacts = contacts.filter(function (contact) {

                return contact.id !== id;

            });

            saveToLocalStorage();

            displayContacts();

            Swal.fire({

                icon: "success",

                title: "Deleted!",

                text: "Contact has been deleted",

                timer: 1500,

                showConfirmButton: false

            });

        }

    });

}




function editContact(id) {

    let contact = contacts.find(function (contact) {

        return contact.id === id;

    });

    if (!contact) return;

    currentEditId = id;

    fullNameInput.value = contact.name;

    phoneInput.value = contact.phone;

    emailInput.value = contact.email;

    addressInput.value = contact.address;

    groupInput.value = contact.group;

    notesInput.value = contact.notes;

    favoriteInput.checked = contact.favorite;

    emergencyInput.checked = contact.emergency;

    selectedPhoto = contact.photo || "";

    let preview = document.querySelector(".contact-photo-preview");

    if (contact.photo) {

        preview.innerHTML = `<img src="${contact.photo}" alt="Contact Photo">`;

    } else {

        preview.innerHTML = `<i class="fas fa-user"></i>`;

    }

    saveBtn.classList.add("d-none");

    updateBtn.classList.remove("d-none");

    document.getElementById("addContactModalLabel").innerText =
        "Update Contact";

    contactModal.show();

}



function updateContact() {

    if (!contactForm.checkValidity()) {

        contactForm.reportValidity();

        return;
    }

    if (!validateContact()) {
        return;
    }

    let index = contacts.findIndex(function (contact) {

        return contact.id === currentEditId;

    });

    if (index === -1) return;

    contacts[index] = getContactData();

    saveToLocalStorage();

    displayContacts();

    clearForm();

    contactModal.hide();

    Swal.fire({

        icon: "success",

        title: "Updated!",

        text: "Contact updated successfully",

        timer: 1800,

        showConfirmButton: false

    });

}



function searchContacts() {

    let searchValue = searchInput.value.toLowerCase().trim();

    let filteredContacts = contacts.filter(function (contact) {

        return (

            contact.name.toLowerCase().includes(searchValue) ||

            contact.phone.toLowerCase().includes(searchValue) ||

            contact.email.toLowerCase().includes(searchValue)

        );

    });

    displayContacts(filteredContacts);

}



photoInput.addEventListener("change", function () {

    let file = photoInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {

        Swal.fire({
            icon: "error",
            title: "Invalid File",
            text: "Please select an image"
        });

        photoInput.value = "";

        return;
    }

    let reader = new FileReader();

    reader.onload = function (event) {

        selectedPhoto = event.target.result;

        let preview = document.querySelector(".contact-photo-preview");

        preview.innerHTML = `
            <img src="${selectedPhoto}" alt="Contact Photo">
        `;

    };

    reader.readAsDataURL(file);

});




saveBtn.addEventListener("click", addContact);




updateBtn.addEventListener("click", updateContact);


searchInput.addEventListener("input", searchContacts);



document.getElementById("addContactBtn").addEventListener("click", function () {

    clearForm();

});




modalElement.addEventListener("hidden.bs.modal", function () {

    clearForm();

});


displayContacts();
