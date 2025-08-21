document.addEventListener("DOMContentLoaded", () => {
  // --- Seletores de Telas e Elementos ---
  const screens = {
    home: document.getElementById("home-screen"),
    register: document.getElementById("register-screen"),
    login: document.getElementById("login-screen"),
    services: document.getElementById("services-screen"),
    schedule: document.getElementById("schedule-screen"),
    confirmation: document.getElementById("confirmation-screen"),
  };

  const homeButtons = {
    login: document.getElementById("login-btn"),
    register: document.getElementById("register-btn"),
  };

  const backButtons = {
    backToHomeRegister: document.getElementById("back-to-home-register"),
    backToHomeLogin: document.getElementById("back-to-home-login"),
    backToServices: document.getElementById("back-to-services"),
    backToSchedule: document.getElementById("back-to-schedule"),
  };

  const forms = {
    register: document.getElementById("register-form"),
    login: document.getElementById("login-form"),
    scheduling: document.getElementById("scheduling-form"),
  };

  const serviceCard = document.querySelector(".service-card");
  const logoutBtn = document.getElementById("logout-btn");
  const confirmScheduleBtn = document.getElementById("confirm-schedule-btn");

  const calendarElements = {
    monthYear: document.getElementById("current-month-year"),
    prevBtn: document.getElementById("prev-month-btn"),
    nextBtn: document.getElementById("next-month-btn"),
    grid: document.getElementById("calendar-grid"),
  };

  const timeSlotsContainer = document.getElementById("time-slots");

  const confirmationElements = {
    service: document.getElementById("conf-service"),
    date: document.getElementById("conf-date"),
    time: document.getElementById("conf-time"),
    address: document.getElementById("conf-address"),
    problem: document.getElementById("conf-problem"),
  };

  // --- Dados do Agendamento e do Calendário ---
  let currentMonth = new Date().getMonth();
  let currentYear = new Date().getFullYear();
  let selectedDate = null;
  let selectedTime = null;
  let selectedService = null;
  const availableTimeSlots = ["09:30 ", "10:30", "14:00", "15:30", "17:00"];

  // --- Funções de Navegação e Estado ---

  function showScreen(screenId) {
    Object.values(screens).forEach((screen) => {
      screen.classList.remove("active");
    });
    screens[screenId].classList.add("active");
  }

  function checkLoginStatus() {
    const user = localStorage.getItem("currentUser");
    if (user) {
      showScreen("services");
    } else {
      showScreen("home");
    }
  }

  // --- Lógica de Cadastro e Login ---

  forms.register.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("reg-name").value;
    const email = document.getElementById("reg-email").value;
    const phone = document.getElementById("reg-phone").value; // Certifique-se que esta linha está presente
    const password = document.getElementById("reg-password").value;
    const confirmPassword = document.getElementById(
      "reg-confirm-password"
    ).value;

    if (password !== confirmPassword) {
      alert("A senha e a confirmação de senha não coincidem.");
      return;
    }

    const user = { name, email, phone, password };
    localStorage.setItem(email, JSON.stringify(user));
    alert("Cadastro realizado com sucesso! Agora você pode fazer login.");
    showScreen("login");
    forms.register.reset();
  });

  forms.login.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;
    const user = JSON.parse(localStorage.getItem(email));

    if (user && user.password === password) {
      localStorage.setItem("currentUser", email);
      showScreen("services");
      forms.login.reset();
    } else {
      alert("Email ou senha incorretos.");
    }
  });

  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("currentUser");
    alert("Você foi desconectado.");
    showScreen("home");
  });

  // --- Lógica do Calendário ---

  function renderCalendar() {
    calendarElements.grid.innerHTML = "";
    const today = new Date();
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const startDayIndex = firstDay.getDay(); // 0 (Domingo) a 6 (Sábado)

    calendarElements.monthYear.textContent = new Intl.DateTimeFormat("pt-BR", {
      month: "long",
      year: "numeric",
    }).format(firstDay);

    // Dias da semana
    const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    weekDays.forEach((day) => {
      const dayLabel = document.createElement("div");
      dayLabel.classList.add("day-label");
      dayLabel.textContent = day;
      calendarElements.grid.appendChild(dayLabel);
    });

    // Dias vazios no início do mês
    for (let i = 0; i < startDayIndex; i++) {
      const emptyDay = document.createElement("div");
      emptyDay.classList.add("calendar-day", "empty-day");
      calendarElements.grid.appendChild(emptyDay);
    }

    // Dias do mês
    for (let day = 1; day <= lastDay.getDate(); day++) {
      const dayDiv = document.createElement("div");
      dayDiv.classList.add("calendar-day");
      dayDiv.textContent = day;
      dayDiv.dataset.day = day;

      const fullDate = new Date(currentYear, currentMonth, day);
      const dayOfWeek = fullDate.getDay(); // Retorna 0 (domingo) a 6 (sábado)

      // Verifica se a data é anterior ao dia de hoje OU se é fim de semana (sábado ou domingo)
      if (
        fullDate <
          new Date(today.getFullYear(), today.getMonth(), today.getDate()) ||
        dayOfWeek === 0 ||
        dayOfWeek === 6
      ) {
        dayDiv.classList.add("disabled");
        // Não adicionamos o evento de clique para dias desabilitados
      } else {
        dayDiv.addEventListener("click", () => selectDate(fullDate));
      }

      calendarElements.grid.appendChild(dayDiv);
    }
  }

  function selectDate(date) {
    selectedDate = date;
    document
      .querySelectorAll(".calendar-day")
      .forEach((day) => day.classList.remove("active"));
    document
      .querySelector(`.calendar-day[data-day="${date.getDate()}"]`)
      .classList.add("active");
    generateTimeSlots();
  }

  function generateTimeSlots() {
    timeSlotsContainer.innerHTML = "";
    availableTimeSlots.forEach((time) => {
      const timeSlot = document.createElement("div");
      timeSlot.classList.add("time-slot");
      timeSlot.textContent = time;
      timeSlot.addEventListener("click", () => selectTime(timeSlot, time));
      timeSlotsContainer.appendChild(timeSlot);
    });
  }

  function selectTime(element, time) {
    selectedTime = time;
    document
      .querySelectorAll(".time-slot")
      .forEach((slot) => slot.classList.remove("active"));
    element.classList.add("active");
  }

  calendarElements.prevBtn.addEventListener("click", () => {
    currentMonth--;
    if (currentMonth < 0) {
      currentMonth = 11;
      currentYear--;
    }
    renderCalendar();
  });

  calendarElements.nextBtn.addEventListener("click", () => {
    currentMonth++;
    if (currentMonth > 11) {
      currentMonth = 0;
      currentYear++;
    }
    renderCalendar();
  });

  // --- Lógica de Agendamento ---

  forms.scheduling.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime) {
      alert("Por favor, selecione a data e a hora do agendamento.");
      return;
    }

    const address = document.getElementById("address").value;
    const problemInfo = document.getElementById("problem-info").value;

    // Exibir os dados na tela de confirmação
    confirmationElements.service.textContent = selectedService;
    confirmationElements.date.textContent =
      selectedDate.toLocaleDateString("pt-BR");
    confirmationElements.time.textContent = selectedTime;
    confirmationElements.address.textContent = address;
    confirmationElements.problem.textContent = problemInfo;

    showScreen("confirmation");
  });

  // Dentro do evento de clique de confirmScheduleBtn
  confirmScheduleBtn.addEventListener("click", () => {
    // Coletar os dados do agendamento do DOM
    const userEmail = localStorage.getItem("currentUser");
    const userData = JSON.parse(localStorage.getItem(userEmail));

    const appointmentData = {
      clientName: userData.name,
      clientEmail: userEmail,
      clientPhone: userData.phone, // Certifique-se que esta linha está presente
      service: confirmationElements.service.textContent,
      date: confirmationElements.date.textContent,
      time: confirmationElements.time.textContent,
      address: document.getElementById("address").value,
      problem: document.getElementById("problem-info").value,
    };

    // A URL do seu endpoint no back-end
    const endpointUrl = "http://localhost:3000/api/schedule";

    // Enviar os dados para o servidor usando uma requisição POST
    fetch(endpointUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(appointmentData), // Converte o objeto JavaScript em uma string JSON
    })
      .then((response) => {
        // Verifica se a resposta foi bem-sucedida (status 200)
        if (!response.ok) {
          throw new Error("Erro na resposta do servidor.");
        }
        return response.json();
      })
      .then((data) => {
        console.log("Resposta do servidor:", data);
        if (data.success) {
          alert("Agendamento confirmado com sucesso!");
          // Limpa os formulários e retorna para a tela de serviços
          forms.scheduling.reset();
          selectedDate = null;
          selectedTime = null;
          renderCalendar();
          showScreen("services");
        } else {
          alert("Ocorreu um erro ao confirmar o agendamento.");
        }
      })
      .catch((error) => {
        console.error("Erro de conexão ou no servidor:", error);
        alert(
          "Não foi possível se conectar ao servidor. Por favor, tente novamente mais tarde."
        );
      });
  });

  // --- Navegação entre Telas (Botões) ---
  homeButtons.login.addEventListener("click", () => showScreen("login"));
  homeButtons.register.addEventListener("click", () => showScreen("register"));

  backButtons.backToHomeRegister.addEventListener("click", () =>
    showScreen("home")
  );
  backButtons.backToHomeLogin.addEventListener("click", () =>
    showScreen("home")
  );
  backButtons.backToServices.addEventListener("click", () =>
    showScreen("services")
  );
  backButtons.backToSchedule.addEventListener("click", () =>
    showScreen("schedule")
  );

  serviceCard.addEventListener("click", () => {
    selectedService = serviceCard.dataset.service;
    document.getElementById("service-title").textContent = selectedService;
    showScreen("schedule");
    renderCalendar();
    generateTimeSlots();
  });

  // --- Inicialização ---
  checkLoginStatus();
});
