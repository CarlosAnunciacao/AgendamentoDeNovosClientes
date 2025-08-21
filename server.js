const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

let appointments = [];

// Endpoint para receber os dados do agendamento
app.post("/api/schedule", (req, res) => {
  const newAppointment = req.body;

  // Adiciona um ID único e a data de criação
  newAppointment.id = Date.now().toString(); // Adicionando um ID único
  newAppointment.creationDate = new Date();

  appointments.push(newAppointment);

  console.log("--- Novo Agendamento Recebido ---");
  console.log(newAppointment);
  console.log("---------------------------------");
  console.log("Total de agendamentos:", appointments.length);

  res.status(200).json({
    success: true,
    message: "Agendamento salvo com sucesso!",
    data: newAppointment,
  });
});

// Endpoint para listar todos os agendamentos
app.get("/api/appointments", (req, res) => {
  res.status(200).json(appointments);
});

// Novo Endpoint para deletar um agendamento por ID
app.delete("/api/appointments/:id", (req, res) => {
  const { id } = req.params;
  const initialLength = appointments.length;

  // Filtra o array, mantendo apenas os agendamentos que NÃO têm o ID correspondente
  appointments = appointments.filter((appointment) => appointment.id !== id);

  if (appointments.length < initialLength) {
    console.log(`Agendamento com ID ${id} foi excluído.`);
    res
      .status(200)
      .json({ success: true, message: "Agendamento excluído com sucesso." });
  } else {
    res
      .status(404)
      .json({ success: false, message: "Agendamento não encontrado." });
  }
});

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});
