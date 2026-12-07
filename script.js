
/* ---------------------------------
   Prashant Shrestha — Portfolio
   --------------------------------- */

document.addEventListener("DOMContentLoaded", () => {

  // ---------------------------------
  // 1. DARK / LIGHT MODE
  // ---------------------------------

  const themeToggle = document.querySelector(".theme-toggle");
  const themeIcon = document.querySelector(".theme-icon");

  let savedTheme = "light";

  try {
    savedTheme = localStorage.getItem("portfolio-theme") || "light";
  } catch (error) {
    console.warn("Local storage unavailable:", error);
  }

  const initialTheme = savedTheme;

  document.documentElement.setAttribute("data-theme", initialTheme);

  function updateThemeIcon(theme) {
    if (!themeIcon) return;
    themeIcon.textContent = theme === "dark" ? "☀" : "☾";
  }

  updateThemeIcon(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {

      const currentTheme =
        document.documentElement.getAttribute("data-theme");

      const newTheme =
        currentTheme === "dark" ? "light" : "dark";

      document.documentElement.setAttribute("data-theme", newTheme);

      try {
        localStorage.setItem("portfolio-theme", newTheme);
      } catch (error) {
        console.warn("Could not save theme:", error);
      }

      updateThemeIcon(newTheme);
    });
  }


  // ---------------------------------
  // 2. MOBILE NAVIGATION
  // ---------------------------------

  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", () => {

      const isOpen = navLinks.classList.toggle("open");

      menuToggle.setAttribute("aria-expanded", String(isOpen));

    });

    navLinks.querySelectorAll("a").forEach(link => {

      link.addEventListener("click", () => {

        navLinks.classList.remove("open");

        menuToggle.setAttribute("aria-expanded", "false");

      });

    });

  }


  // ---------------------------------
  // 3. SCROLL REVEAL ANIMATIONS
  // ---------------------------------

  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {

        entries.forEach(entry => {

          if (entry.isIntersecting) {

            entry.target.classList.add("is-visible");

            observer.unobserve(entry.target);

          }

        });

      },
      { threshold: 0.12 }
    );

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });

  } else {

    revealElements.forEach(element => {
      element.classList.add("is-visible");
    });

  }


  // ---------------------------------
  // 4. ACTIVE NAVIGATION LINK
  // ---------------------------------

  const sections = document.querySelectorAll("main section[id]");

  const navigationItems =
    document.querySelectorAll(".nav-links a[href^='#']");

  if ("IntersectionObserver" in window) {

    const sectionObserver = new IntersectionObserver(
      entries => {

        entries.forEach(entry => {

          if (entry.isIntersecting) {

            const currentId = entry.target.id;

            navigationItems.forEach(link => {

              link.classList.toggle(
                "active",
                link.getAttribute("href") === `#${currentId}`
              );

            });

          }

        });

      },
      { rootMargin: "-30% 0px -60% 0px" }
    );

    sections.forEach(section => {
      sectionObserver.observe(section);
    });

  }


  // ---------------------------------
  // 5. AUTOMATIC FOOTER YEAR
  // ---------------------------------

  const yearElement = document.querySelector("#current-year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }


  // ---------------------------------
  // 6. AI PORTFOLIO CHATBOT
  // ---------------------------------

  const chatToggle = document.getElementById("chat-toggle");
  const chatWindow = document.getElementById("chat-window");
  const chatClose = document.getElementById("chat-close");
  const chatForm = document.getElementById("chat-form");
  const chatInput = document.getElementById("chat-input");
  const chatMessages = document.getElementById("chat-messages");
  const chatSend = document.getElementById("chat-send");

  // Cloudflare Worker URL
  const CHAT_API_URL =
    "https://prashant-portfolio-chatbot.percy-shrestha-1998.workers.dev";

  // Keep conversation history
  const conversation = [];

  // Check all required chatbot elements
  if (
    chatToggle &&
    chatWindow &&
    chatClose &&
    chatForm &&
    chatInput &&
    chatMessages &&
    chatSend
  ) {

    // Open chatbot
    chatToggle.addEventListener("click", () => {

      chatWindow.classList.toggle("open");

      if (chatWindow.classList.contains("open")) {
        chatInput.focus();
      }

    });

    // Close chatbot
    chatClose.addEventListener("click", () => {
      chatWindow.classList.remove("open");
    });


    // Add a message to the chat window
    function addChatMessage(text, sender) {

      const message = document.createElement("div");

      message.className = `chat-message ${sender}-message`;

      message.textContent = text;

      chatMessages.appendChild(message);

      chatMessages.scrollTop = chatMessages.scrollHeight;

      return message;
    }


    // Send message to Cloudflare Worker
    chatForm.addEventListener("submit", async event => {

      event.preventDefault();

      const question = chatInput.value.trim();

      if (!question || chatSend.disabled) {
        return;
      }

      // Display user message
      addChatMessage(question, "user");

      conversation.push({
        role: "user",
        content: question
      });

      // Limit conversation history
      while (conversation.length > 10) {
        conversation.shift();
      }

      chatInput.value = "";

      chatSend.disabled = true;

      const loadingMessage = addChatMessage(
        "Thinking...",
        "bot"
      );

      try {

        // Send POST request to Cloudflare Worker
        const response = await fetch(CHAT_API_URL, {

          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            messages: conversation
          })

        });

        // Read response safely
        const responseText = await response.text();

        let data;

        try {

          data = JSON.parse(responseText);

        } catch {

          throw new Error(
            `Invalid server response (HTTP ${response.status}).`
          );

        }

        // Check server response
        if (!response.ok) {

          throw new Error(
            data.error || `Server error: ${response.status}`
          );

        }

        if (!data.reply || typeof data.reply !== "string") {

          throw new Error(
            "The server did not return a valid AI response."
          );

        }

        // Display AI response
        loadingMessage.textContent = data.reply;

        conversation.push({
          role: "assistant",
          content: data.reply
        });

      } catch (error) {

        console.error("Chatbot error:", error);

        loadingMessage.textContent =
          `Sorry, something went wrong: ${error.message}`;

        // Remove failed user message from history
        conversation.pop();

      } finally {

        chatSend.disabled = false;

        chatInput.focus();

        chatMessages.scrollTop = chatMessages.scrollHeight;

      }

    });

  } else {

    console.warn(
      "Chatbot not initialized. Check the chatbot HTML element IDs."
    );

  }

});
// ---------------------------------
// 7. CONTACT AND BACK TO TOP
// ---------------------------------

document.querySelectorAll('a[href="#contact"], a[href="#top"]').forEach(link => {

  link.addEventListener("click", event => {

    const targetId = link.getAttribute("href");
    const target = document.querySelector(targetId);

    if (target) {
      event.preventDefault();

      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }

  });

});
