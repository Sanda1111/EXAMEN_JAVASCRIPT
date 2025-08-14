const API_URL = "https://stn-examen-ctd5q6-bfec83-77-237-241-121.traefik.me/messages";

const currentUserId = 2;

const messagesList = document.getElementById("messages");
const detailsDiv = document.getElementById("details");
const form = document.getElementById("formMessage");
const contentInput = document.getElementById("content");
const feedback = document.getElementById("formFeedback");
const resetFilterBtn = document.getElementById("resetFilter");

let messages = []; 
let filteredUserId = null; 

async function chargerMessages() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`Erreur ${res.status}`);
    messages = await res.json();
    afficherMessages();
    resetFilterBtn.style.display = filteredUserId ? "block" : "none";
  } catch (err) {
    detailsDiv.innerHTML = `<p style="color:red">Erreur lors du chargement des messages.</p>`;
    console.error(err);
  }
}

function afficherMessages() {
  messagesList.innerHTML = "";

  let list = messages;
  if (filteredUserId) {
    list = messages.filter(m => m.user.id === filteredUserId);
  }

  if (list.length === 0) {
    messagesList.innerHTML = "<li>Aucun message à afficher.</li>";
    return;
  }

  list.forEach(msg => {
    const li = document.createElement("li");


    const infoDiv = document.createElement("div");
    infoDiv.classList.add("message-info");

    const authorSpan = document.createElement("span");
    authorSpan.textContent = msg.user.name;
    authorSpan.classList.add("message-author");
    authorSpan.title = "Voir les messages de cet utilisateur";
    authorSpan.addEventListener("click", (e) => {
      e.stopPropagation(); // éviter le clic sur le li
      filteredUserId = msg.user.id;
      afficherMessages();
      detailsDiv.innerHTML = `<p>Filtre activé : messages de <strong>${msg.user.name}</strong></p>`;
      resetFilterBtn.style.display = "block";
    });

    const contentSpan = document.createElement("span");
    contentSpan.textContent = ` : ${msg.content}`;

    infoDiv.appendChild(authorSpan);
    infoDiv.appendChild(contentSpan);

    li.appendChild(infoDiv);


    if (msg.userId === currentUserId) {
      const editBtn = document.createElement("button");
      editBtn.textContent = "Modifier";
      editBtn.classList.add("edit-btn");
      editBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        afficherFormulaireModification(msg);
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "Supprimer";
      deleteBtn.classList.add("delete-btn");
      deleteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        confirmerSuppression(msg.id);
      });

      li.appendChild(editBtn);
      li.appendChild(deleteBtn);
    }


    li.addEventListener("click", () => {
      afficherDetails(msg);
    });

    messagesList.appendChild(li);
  });
}


function afficherDetails(msg) {
  detailsDiv.innerHTML = `
    <h2>Détails du message</h2>
    <p><strong>Auteur :</strong> ${msg.user.name} (${msg.user.username})</p>
    <p><strong>Message :</strong> ${msg.content}</p>
    <p><strong>ID :</strong> ${msg.id}</p>
    <p><strong>Créé le :</strong> ${new Date(msg.createdAt).toLocaleString()}</p>
    <p><strong>Mis à jour le :</strong> ${new Date(msg.updatedAt).toLocaleString()}</p>
  `;
}


form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const newContent = contentInput.value.trim();
  if (!newContent) {
    feedback.style.color = "red";
    feedback.textContent = "Le message ne peut pas être vide.";
    return;
  }

  feedback.textContent = "";

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: newContent, userId: currentUserId }),
    });

    if (!res.ok) throw new Error(`Erreur ${res.status}`);


    await chargerMessages();

    contentInput.value = "";
    feedback.style.color = "green";
    feedback.textContent = "Message ajouté avec succès !";
  } catch (err) {
    feedback.style.color = "red";
    feedback.textContent = "Erreur lors de l'ajout du message.";
    console.error(err);
  }
});

function afficherFormulaireModification(msg) {
  const nouveauContenu = prompt("Modifier le message :", msg.content);
  if (nouveauContenu === null) return; // annuler

  const trimmed = nouveauContenu.trim();
  if (!trimmed) {
    alert("Le message ne peut pas être vide.");
    return;
  }

  modifierMessage(msg.id, trimmed);
}

async function modifierMessage(id, contenu) {
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: contenu }),
    });

    if (!res.ok) throw new Error(`Erreur ${res.status}`);

    await chargerMessages();
    feedback.style.color = "green";
    feedback.textContent = "Message modifié avec succès !";
  } catch (err) {
    feedback.style.color = "red";
    feedback.textContent = "Erreur lors de la modification.";
    console.error(err);
  }
}


function confirmerSuppression(id) {
  if (confirm("Voulez-vous vraiment supprimer ce message ?")) {
    supprimerMessage(id);
  }
}


async function supprimerMessage(id) {
  try {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`Erreur ${res.status}`);

    await chargerMessages();
    feedback.style.color = "green";
    feedback.textContent = "Message supprimé avec succès !";
  } catch (err) {
    feedback.style.color = "red";
    feedback.textContent = "Erreur lors de la suppression.";
    console.error(err);
  }
}


resetFilterBtn.addEventListener("click", () => {
  filteredUserId = null;
  afficherMessages();
  detailsDiv.innerHTML = `<p>Cliquez sur un message pour voir ses détails ici.</p>`;
  resetFilterBtn.style.display = "none";
});

chargerMessages();
