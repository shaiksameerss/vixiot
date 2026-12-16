
/* ==========================================
   VIXIOT AI CHATBOT
   Azure FastAPI Backend
========================================== */

// HTML Elements
const chatToggle = document.getElementById("vixiot-chat-toggle");
const chatWindow = document.getElementById("vixiot-chat-window");
const chatClose = document.getElementById("vixiot-chat-close");
const chatInput = document.getElementById("vixiot-chat-input");
const chatSend = document.getElementById("vixiot-chat-send");
const chatMessages = document.getElementById("vixiot-chat-messages");

// Azure Backend API URL
const BACKEND_URL =
    "https://vixiot-chatbot-api-unique-b2h5cze7hshpffas.centralindia-01.azurewebsites.net/chat";

// Check HTML elements
if (
    !chatToggle ||
    !chatWindow ||
    !chatClose ||
    !chatInput ||
    !chatSend ||
    !chatMessages
) {
    console.error("VIXIOT Chatbot: Required HTML elements not found.");
}


// ==========================================
// OPEN CHAT WINDOW
// ==========================================

chatToggle.addEventListener("click", () => {
    chatWindow.style.display = "flex";
    chatInput.focus();
});


// ==========================================
// CLOSE CHAT WINDOW
// ==========================================

chatClose.addEventListener("click", () => {
    chatWindow.style.display = "none";
});


// ==========================================
// DISPLAY MESSAGES
// ==========================================

function addMessage(text, type) {

    const message = document.createElement("div");

    message.className =
        type === "user"
            ? "vixiot-user-message"
            : "vixiot-bot-message";

    message.textContent = text;

    chatMessages.appendChild(message);

    chatMessages.scrollTop = chatMessages.scrollHeight;

}


// ==========================================
// SEND BUTTON EVENT
// ==========================================

chatSend.addEventListener("click", sendMessage);


// ENTER KEY EVENT
chatInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();

        sendMessage();

    }

});


// ==========================================
// SEND MESSAGE TO AZURE BACKEND
// ==========================================

async function sendMessage() {

    const question = chatInput.value.trim();

    if (!question) return;

    if (question.length > 2000) {

        addMessage(
            "Please keep your question under 2,000 characters.",
            "bot"
        );

        return;
    }

    // Display user message
    addMessage(question, "user");

    chatInput.value = "";

    chatSend.disabled = true;

    // Loading message
    const loadingMessage = document.createElement("div");

    loadingMessage.className = "vixiot-bot-message";

    loadingMessage.textContent = "Thinking...";

    chatMessages.appendChild(loadingMessage);

    chatMessages.scrollTop = chatMessages.scrollHeight;

    try {

        console.log("Sending request to Azure:", BACKEND_URL);

        // API REQUEST
        const response = await fetch(BACKEND_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },

            body: JSON.stringify({
                message: question
            })

        });

        // Read response
        const responseData = await response.json();

        console.log("Azure API Response:", responseData);

        // Check HTTP status
        if (!response.ok) {

            throw new Error(
                responseData.detail ||
                `Server error: ${response.status}`
            );

        }

        // Remove loading message
        loadingMessage.remove();

        // Display AI response
        addMessage(
            responseData.answer || "No answer received from AI.",
            "bot"
        );

    }

    catch (error) {

        console.error("VIXIOT Chatbot Error:", error);

        loadingMessage.remove();

        addMessage(
            "Sorry, our AI assistant is temporarily unavailable. Please try again later.",
            "bot"
        );

    }

    finally {

        chatSend.disabled = false;

        chatInput.focus();

    }

}

console.log("VIXIOT AI Chatbot initialized successfully.");
