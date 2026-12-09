const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const states = [
  { id: 1, name: "Andhra Pradesh", population: 49386799, literacyRate: 67.02, annualBudget: 279279, gdp: 14000000 },
  { id: 2, name: "Arunachal Pradesh", population: 1383727, literacyRate: 65.38, annualBudget: 28000, gdp: 300000 },
  { id: 3, name: "Assam", population: 31205576, literacyRate: 72.19, annualBudget: 122000, gdp: 4500000 },
  { id: 4, name: "Bihar", population: 104099452, literacyRate: 61.80, annualBudget: 261885, gdp: 6500000 },
  { id: 5, name: "Chhattisgarh", population: 25545198, literacyRate: 70.28, annualBudget: 121500, gdp: 4000000 },
  { id: 6, name: "Goa", population: 1458545, literacyRate: 88.70, annualBudget: 25000, gdp: 800000 },
  { id: 7, name: "Gujarat", population: 63872399, literacyRate: 78.03, annualBudget: 243965, gdp: 21000000 },
  { id: 8, name: "Haryana", population: 25351462, literacyRate: 75.55, annualBudget: 180000, gdp: 9000000 }
];


app.get("/states", (req, res) => {
  res.status(200).json(states);
});


app.get("/states/highest-gdp", (req, res) => {
  let highest = states[0];

  for (let i = 1; i < states.length; i++) {
    if (states[i].gdp > highest.gdp) {
      highest = states[i];
    }
  }
  res.status(200).json(highest);
});


app.get("/states/:id", (req, res) => {
  const id = Number(req.params.id);
  let foundState = null;

  for (let i = 0; i < states.length; i++) {
    if (states[i].id === id) {
      foundState = states[i];
      break;
    }
  }
  if (foundState === null) {
    return res.status(404).json({ message: "State not found" });
  }
  res.status(200).json(foundState);
});


app.post("/states", (req, res) => {
  let newState = {};
  newState.id = states.length + 1;
  newState.name = req.body.name;
  newState.population = req.body.population;
  newState.literacyRate = req.body.literacyRate;
  newState.annualBudget = req.body.annualBudget;
  newState.gdp = req.body.gdp;

  states.push(newState);
  res.status(201).json(newState);
});


app.put("/states/:id", (req, res) => {
  const id = Number(req.params.id);
  let index = -1;

  for (let i = 0; i < states.length; i++) {
    if (states[i].id === id) {
      index = i;
      break;
    }
  }
  if (index === -1) {
    return res.status(404).json({ message: "State not found" });
  }
  states[index].name = req.body.name;
  states[index].population = req.body.population;
  states[index].literacyRate = req.body.literacyRate;
  states[index].annualBudget = req.body.annualBudget;
  states[index].gdp = req.body.gdp;

  res.status(200).json(states[index]);
});


app.put("/states/:id/budget", (req, res) => {
  const id = Number(req.params.id);

  for (let i = 0; i < states.length; i++) {
    if (states[i].id === id) {
      states[i].annualBudget = req.body.annualBudget;
      return res.status(200).json(states[i]);
    }
  }
  res.status(404).json({ message: "State not found" });
});


app.put("/states/:id/population", (req, res) => {
  const id = Number(req.params.id);

  for (let i = 0; i < states.length; i++) {
    if (states[i].id === id) {
      states[i].population = req.body.population;
      return res.status(200).json(states[i]);
    }
  }
  res.status(404).json({ message: "State not found" });
});


app.patch("/states/:id/literacy", (req, res) => {
  const id = Number(req.params.id);

  for (let i = 0; i < states.length; i++) {
    if (states[i].id === id) {
      states[i].literacyRate = req.body.literacyRate;
      return res.status(200).json(states[i]);
    }
  }
  res.status(404).json({ message: "State not found" });
});


// Create one patch route here which will increse gpd by percentage give in body . 
// state/:id/increse-gdp 

// {
//   "percentage":10
// }




app.patch("/states/:id/increase-gdp", (req, res) => {
  const id = Number(req.params.id);
  const percentage = Number(req.body.percentage);

  for (let i = 0; i < states.length; i++) {
    if (states[i].id === id) {
      const increaseAmount = (states[i].gdp * percentage) / 100;
      states[i].gdp = states[i].gdp + increaseAmount;

      return res.status(200).json(states[i]);
    }
  }
});




app.patch("/states/:id/gdp", (req, res) => {
  const id = Number(req.params.id);

  for (let i = 0; i < states.length; i++) {
    if (states[i].id === id) {
      states[i].gdp = req.body.gdp;
      return res.status(200).json(states[i]);
    }
  }
  res.status(404).json({ message: "State not found" });
});


app.patch("/states/:id", (req, res) => {
  const id = Number(req.params.id);

  for (let i = 0; i < states.length; i++) {
    if (states[i].id === id) {
      if (req.body.name !== undefined) states[i].name = req.body.name;
      if (req.body.population !== undefined) states[i].population = req.body.population;
      if (req.body.literacyRate !== undefined) states[i].literacyRate = req.body.literacyRate;
      if (req.body.annualBudget !== undefined) states[i].annualBudget = req.body.annualBudget;
      if (req.body.gdp !== undefined) states[i].gdp = req.body.gdp;
      return res.status(200).json(states[i]);
    }
  }

  res.status(404).json({ message: "State not found" });
});


app.delete("/states/:id", (req, res) => {
  const id = Number(req.params.id);

  for (let i = 0; i < states.length; i++) {
    if (states[i].id === id) {
      states.splice(i, 1);
      return res.status(204).json();
    }
  }
  res.status(404).json({ message: "State not found" });
});


app.delete("/states/low-literacy/:percentage", (req, res) => {
  const percent = Number(req.params.percentage);
  let count = 0;

  for (let i = states.length - 1; i >= 0; i--) {
    if (states[i].literacyRate < percent) {
      states.splice(i, 1);
      count++;
    }
  }
  res.status(200).json({ deletedCount: count });
});


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});