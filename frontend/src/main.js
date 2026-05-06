import "./style.css";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3000/api"}/items`;

const form = document.getElementById("item-form");
const formTitle = document.getElementById("form-title");
const idInput = document.getElementById("item-id");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const cancelBtn = document.getElementById("cancel-btn");
const refreshBtn = document.getElementById("refresh-btn");
const statusText = document.getElementById("status");
const itemsBody = document.getElementById("items-body");
const transactionLog = document.getElementById("transaction-log");

let items = [];
const frontendLogs = [];

function addFrontendLog(action, success, detail) {
  const entry = {
    time: new Date().toLocaleTimeString("id-ID"),
    action,
    success,
    detail
  };

  frontendLogs.unshift(entry);

  if (frontendLogs.length > 8) {
    frontendLogs.pop();
  }

  transactionLog.innerHTML = frontendLogs
    .map(
      (log) => `
        <li class="log-item ${log.success ? "success" : "failed"}">
          <span class="log-meta">${log.time} • ${log.action}</span>
          <span class="log-detail">${log.detail}</span>
        </li>
      `
    )
    .join("");

  if (success) {
    console.info(`[FRONTEND] ${action} BERHASIL - ${detail}`);
  } else {
    console.error(`[FRONTEND] ${action} GAGAL - ${detail}`);
  }
}

function setStatus(message, isError = false) {
  statusText.textContent = message;
  statusText.classList.toggle("error", isError);
}

function resetForm() {
  idInput.value = "";
  formTitle.textContent = "Tambah Item";
  cancelBtn.hidden = true;
  form.reset();
}

function formatDate(value) {
  if (!value) {
    return "-";
  }

  return new Date(value).toLocaleString("id-ID");
}

function renderRows() {
  if (!items.length) {
    itemsBody.innerHTML = `
      <tr>
        <td colspan="4" class="empty-row">Belum ada data. Silakan tambahkan item.</td>
      </tr>
    `;
    return;
  }

  itemsBody.innerHTML = items
    .map(
      (item) => `
        <tr>
          <td>${item.title}</td>
          <td>${item.description || "-"}</td>
          <td>${formatDate(item.updatedAt)}</td>
          <td>
            <div class="row-actions">
              <button class="icon-btn" data-action="edit" data-id="${item.id}">Edit</button>
              <button class="icon-btn danger" data-action="delete" data-id="${item.id}">Hapus</button>
            </div>
          </td>
        </tr>
      `
    )
    .join("");
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json"
    },
    ...options
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({ message: "Request gagal" }));
    throw new Error(payload.message || "Request gagal");
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

async function loadItems() {
  try {
    setStatus("Memuat data...");
    items = await request(API_URL);
    renderRows();
    setStatus(`Data berhasil dimuat (${items.length} item).`);
    addFrontendLog("GET /items", true, `Total data: ${items.length}`);
  } catch (error) {
    setStatus(error.message, true);
    addFrontendLog("GET /items", false, error.message);
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const payload = {
    title: titleInput.value.trim(),
    description: descriptionInput.value.trim()
  };

  if (!payload.title) {
    setStatus("Title wajib diisi.", true);
    addFrontendLog("VALIDASI FORM", false, "Title wajib diisi.");
    return;
  }

  const id = idInput.value;

  try {
    if (id) {
      await request(`${API_URL}/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload)
      });
      setStatus("Item berhasil diperbarui.");
      addFrontendLog("PUT /items/:id", true, `Item ${id} diperbarui.`);
    } else {
      await request(API_URL, {
        method: "POST",
        body: JSON.stringify(payload)
      });
      setStatus("Item berhasil ditambahkan.");
      addFrontendLog("POST /items", true, `Item baru: ${payload.title}`);
    }

    resetForm();
    await loadItems();
  } catch (error) {
    setStatus(error.message, true);
    addFrontendLog(id ? "PUT /items/:id" : "POST /items", false, error.message);
  }
});

cancelBtn.addEventListener("click", () => {
  resetForm();
  setStatus("Mode edit dibatalkan.");
  addFrontendLog("BATAL EDIT", true, "User membatalkan mode edit.");
});

refreshBtn.addEventListener("click", () => {
  addFrontendLog("REFRESH DATA", true, "User memuat ulang daftar item.");
  loadItems();
});

itemsBody.addEventListener("click", async (event) => {
  const target = event.target;

  if (!(target instanceof HTMLButtonElement)) {
    return;
  }

  const id = target.dataset.id;
  const action = target.dataset.action;

  if (!id || !action) {
    return;
  }

  if (action === "edit") {
    const item = items.find((candidate) => candidate.id === id);

    if (!item) {
      setStatus("Item tidak ditemukan.", true);
      addFrontendLog("EDIT ITEM", false, `Item ${id} tidak ditemukan.`);
      return;
    }

    idInput.value = item.id;
    titleInput.value = item.title;
    descriptionInput.value = item.description || "";
    formTitle.textContent = "Edit Item";
    cancelBtn.hidden = false;
    setStatus(`Sedang mengedit: ${item.title}`);
    addFrontendLog("EDIT ITEM", true, `Membuka mode edit untuk ${item.title}.`);
    return;
  }

  if (action === "delete") {
    const confirmed = window.confirm("Yakin ingin menghapus item ini?");

    if (!confirmed) {
      addFrontendLog("DELETE /items/:id", false, "Penghapusan dibatalkan user.");
      return;
    }

    try {
      await request(`${API_URL}/${id}`, { method: "DELETE" });
      setStatus("Item berhasil dihapus.");
      addFrontendLog("DELETE /items/:id", true, `Item ${id} dihapus.`);
      await loadItems();
    } catch (error) {
      setStatus(error.message, true);
      addFrontendLog("DELETE /items/:id", false, error.message);
    }
  }
});

loadItems();
