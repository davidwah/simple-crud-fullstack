import {
  createItemRecord,
  deleteItemRecord,
  getAllItems,
  getItem,
  updateItemRecord
} from "../repositories/items.repository.js";

function logTransaction(action, success, detail) {
  const statusText = success ? "BERHASIL" : "GAGAL";
  console.log(`[BACKEND][TRANSAKSI][${statusText}] ${action} - ${detail}`);
}

function validatePayload(payload) {
  if (!payload || typeof payload !== "object") {
    return "Payload tidak valid.";
  }

  if (!payload.title || typeof payload.title !== "string") {
    return "Field title wajib diisi.";
  }

  if (
    payload.description !== undefined &&
    typeof payload.description !== "string"
  ) {
    return "Field description harus berupa string.";
  }

  return null;
}

export async function getItems(_req, res, next) {
  try {
    const items = await getAllItems();
    logTransaction("GET /api/items", true, `Jumlah item: ${items.length}`);
    res.json(items);
  } catch (error) {
    logTransaction("GET /api/items", false, error.message);
    next(error);
  }
}

export async function getItemById(req, res, next) {
  try {
    const item = await getItem(req.params.id);

    if (!item) {
      logTransaction("GET /api/items/:id", false, `ID ${req.params.id} tidak ditemukan`);
      return res.status(404).json({ message: "Item tidak ditemukan." });
    }

    logTransaction("GET /api/items/:id", true, `ID ${req.params.id} ditemukan`);
    return res.json(item);
  } catch (error) {
    logTransaction("GET /api/items/:id", false, error.message);
    return next(error);
  }
}

export async function createItem(req, res, next) {
  try {
    const errorMessage = validatePayload(req.body);

    if (errorMessage) {
      logTransaction("POST /api/items", false, errorMessage);
      return res.status(400).json({ message: errorMessage });
    }

    const item = await createItemRecord({
      title: req.body.title.trim(),
      description: (req.body.description || "").trim()
    });

    logTransaction("POST /api/items", true, `Item baru ${item.id}`);
    return res.status(201).json(item);
  } catch (error) {
    logTransaction("POST /api/items", false, error.message);
    return next(error);
  }
}

export async function updateItem(req, res, next) {
  try {
    const errorMessage = validatePayload(req.body);

    if (errorMessage) {
      logTransaction("PUT /api/items/:id", false, errorMessage);
      return res.status(400).json({ message: errorMessage });
    }

    const item = await updateItemRecord(req.params.id, {
      title: req.body.title.trim(),
      description: (req.body.description || "").trim()
    });

    if (!item) {
      logTransaction("PUT /api/items/:id", false, `ID ${req.params.id} tidak ditemukan`);
      return res.status(404).json({ message: "Item tidak ditemukan." });
    }

    logTransaction("PUT /api/items/:id", true, `Item ${req.params.id} diperbarui`);
    return res.json(item);
  } catch (error) {
    logTransaction("PUT /api/items/:id", false, error.message);
    return next(error);
  }
}

export async function deleteItem(req, res, next) {
  try {
    const deleted = await deleteItemRecord(req.params.id);

    if (!deleted) {
      logTransaction("DELETE /api/items/:id", false, `ID ${req.params.id} tidak ditemukan`);
      return res.status(404).json({ message: "Item tidak ditemukan." });
    }

    logTransaction("DELETE /api/items/:id", true, `Item ${req.params.id} dihapus`);
    return res.status(204).send();
  } catch (error) {
    logTransaction("DELETE /api/items/:id", false, error.message);
    return next(error);
  }
}
