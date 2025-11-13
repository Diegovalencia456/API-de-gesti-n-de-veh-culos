import express, { Request, Response } from "express";

interface Vehiculo {
  id: number;
  brand: string;
  model: string;
  year: number;
  available: boolean;
}

const app = express();
app.use(express.json());

let vehicles: Vehiculo[] = [
  { id: 1, brand: "Toyota", model: "Hilux", year: 2020, available: true },
  { id: 2, brand: "Chevrolet", model: "Spark", year: 2018, available: false }
];

function getNextId(): number {
  return vehicles.length > 0
    ? Math.max(...vehicles.map(v => v.id)) + 1
    : 1;
}

app.get("/vehicles", (req: Request, res: Response) => {
  res.json(vehicles);
});

app.get("/available-vehicles", (req: Request, res: Response) => {
  res.json(vehicles.filter(v => v.available));
});

app.post("/vehicles", (req: Request, res: Response) => {
  const { brand, model, year } = req.body;

  if (!brand || !model || typeof year !== "number") {
    return res.status(400).json({ error: "brand, model, year son requeridos" });
  }

  const newVehicle: Vehiculo = {
    id: getNextId(),
    brand,
    model,
    year,
    available: true
  };

  vehicles.push(newVehicle);
  res.status(201).json({ message: "Vehicle created", vehicle: newVehicle });
});

app.put("/vehicles", (req: Request, res: Response) => {
  const { id, brand, model, year, available } = req.body;

  if (
    typeof id !== "number" ||
    !brand ||
    !model ||
    typeof year !== "number" ||
    typeof available !== "boolean"
  ) {
    return res.status(400).json({ error: "Campos inválidos o faltantes" });
  }

  const index = vehicles.findIndex(v => v.id === id);
  const newVehicle: Vehiculo = { id, brand, model, year, available };

  if (index === -1) {
    vehicles.push(newVehicle);
    return res.status(201).json({ message: "Vehicle added", vehicle: newVehicle });
  }

  vehicles[index] = newVehicle;
  res.json({ message: "Vehicle replaced", vehicle: newVehicle });
});

app.patch("/vehicles", (req: Request, res: Response) => {
  const { id, ...updates } = req.body;

  if (typeof id !== "number") {
    return res.status(400).json({ error: "id requerido" });
  }

  const vehicle = vehicles.find(v => v.id === id);
  if (!vehicle) return res.status(404).json({ error: "No encontrado" });

  const validFields = ["brand", "model", "year", "available"];
  Object.keys(updates).forEach(key => {
    if (validFields.includes(key)) {
      (vehicle as any)[key] = updates[key];
    }
  });

  res.json({ message: "Vehicle updated", vehicle });
});

app.delete("/vehicles", (req: Request, res: Response) => {
  const { id } = req.body;

  if (typeof id !== "number") {
    return res.status(400).json({ error: "id requerido" });
  }

  const index = vehicles.findIndex(v => v.id === id);
  if (index === -1) return res.status(404).json({ error: "No encontrado" });

  vehicles.splice(index, 1);
  res.json({ message: "Vehicle deleted" });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:${port}");
});
