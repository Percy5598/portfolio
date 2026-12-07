
/* ---------------------------------
   Prashant Shrestha — Portfolio
   --------------------------------- */

document.addEventListener("DOMContentLoaded", () => {

  // ---------------------------------
  // 1. DARK / LIGHT MODE
  // ---------------------------------

  const themeToggle = document.querySelector(".theme-toggle");
  const themeIcon = document.querySelector(".theme-icon");

  // Check whether the user previously selected a theme
  const savedTheme = localStorage.getItem("portfolio-theme");

  // Use saved theme, or light mode by default
  const initialTheme = savedTheme || "light";

  document.documentElement.setAttribute("data-theme", initialTheme);

  // Update the theme button icon
  function updateThemeIcon(theme) {
    if (!themeIcon) return;

    themeIcon.textContent = theme === "dark" ? "☀" : "☾";
  }

  updateThemeIcon(initialTheme);

  // Change theme when button is clicked
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {

      const currentTheme =
        document.documentElement.getAttribute("data-theme");

      const newTheme =
        currentTheme === "dark" ? "light" : "dark";

      document.documentElement.setAttribute(
        "data-theme",
        newTheme
      );

      localStorage.setItem("portfolio-theme", newTheme);

      updateThemeIcon(newTheme);
    });
  }


  // ---------------------------------
  // 2. MOBILE NAVIGATION MENU
  // ---------------------------------

  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", () => {

      const isOpen = navLinks.classList.toggle("open");

      menuToggle.setAttribute("aria-expanded", isOpen);

    });

    // Close menu after clicking a navigation link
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

  // Check browser support
  if ("IntersectionObserver" in window) {

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {

        entries.forEach(entry => {

          if (entry.isIntersecting) {

            entry.target.classList.add("is-visible");

            // Stop observing once the animation has happened
            observer.unobserve(entry.target);

          }

        });

      },
      {
        threshold: 0.12
      }
    );

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });

  } else {

    // Fallback for older browsers
    revealElements.forEach(element => {
      element.classList.add("is-visible");
    });

  }


  // ---------------------------------
  // 4. ACTIVE NAVIGATION LINK
  // ---------------------------------

  const sections = document.querySelectorAll("main section[id]");
  const navigationItems = document.querySelectorAll(".nav-links a[href^='#']");

  if ("IntersectionObserver" in window) {

    const sectionObserver = new IntersectionObserver(
      (entries) => {

        entries.forEach(entry => {

          if (entry.isIntersecting) {

            const currentId = entry.target.getAttribute("id");

            navigationItems.forEach(link => {

              const linkTarget = link.getAttribute("href");

              link.classList.toggle(
                "active",
                linkTarget === `#${currentId}`
              );

            });

          }

        });

      },
      {
        rootMargin: "-30% 0px -60% 0px"
      }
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

// Replace this with your actual Cloudflare Worker URL.
const CHAT_API_URL =
  "https://prashant-portfolio-chatbot.percy-shrestha-1998.workers.dev";

const conversation = [];

if (chatToggle && chatWindow && chatForm) {

  chatToggle.addEventListener("click", () => {
    chatWindow.classList.toggle("open");
    chatInput.focus();
  });

  chatClose.addEventListener("click", () => {
    chatWindow.classList.remove("open");
  });

  function addChatMessage(text, sender) {
    const message = document.createElement("div");

    message.className =
      `chat-message ${sender}-message`;

    // Use textContent, not innerHTML, for user/AI text.
    message.textContent = text;

    chatMessages.appendChild(message);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return message;
  }

  chatForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const question = chatInput.value.trim();

    if (!question || chatSend.disabled) return;

    addChatMessage(question, "user");

    conversation.push({
      role: "user",
      content: question
    });

    chatInput.value = "";
    chatSend.disabled = true;

    const loadingMessage =
      addChatMessage("Thinking...", "bot");

    try {

      const response = await fetch(CHAT_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: conversation
        })
      });

      const data = await response.json();

      if (!response.ok || !data.reply) {
        throw new Error(data.error || "Chatbot request failed.");
      }

      loadingMessage.textContent = data.reply;

      conversation.push({
        role: "assistant",
        content: data.reply
      });

    } catch (error) {

      loadingMessage.textContent =
        "Sorry, I couldn't connect to the assistant. Please try again.";

      conversation.pop();

      console.error("Chatbot error:", error);

    } finally {

      chatSend.disabled = false;
      chatInput.focus();

    }

  });

}
});
