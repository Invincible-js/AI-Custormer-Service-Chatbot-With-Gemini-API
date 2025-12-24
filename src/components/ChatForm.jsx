import { useRef } from "react";

// List of keywords that trigger escalation to a human agent via Chatwoot
const escalationKeywords = [
  "payment",
  "renewal",
  "dns",
  "Connect me to support ",
  "Connect me",
  "transfer",
  "billing",
  "invoice",
  "refund",
  "cancel",
  "upgrade",
  "connect me to a live agent",
  "live agent",
  "agent",
  "talk to agent",
  "support",
  "help me",
  "yes connect me",
];

const ChatForm = ({ chatHistory, setChatHistory, generateBotResponse }) => {
  const inputRef = useRef();

  // Function to check if the user's message contains escalation keywords
  const checkEscalation = (message) => {
    const lower = message.toLowerCase();
    return escalationKeywords.some((keyword) => lower.includes(keyword));
  };

  // Function to open the Chatwoot widget programmatically
  const openChatwootWidget = () => {
    if (window.$chatwoot) {
      window.$chatwoot.toggle(); // Show the Chatwoot live chat
    } else {
      console.warn("Chatwoot widget not loaded");
    }
  };

  // Handles form submission (when user sends a message)
  const handleFormSubmit = (e) => {
    e.preventDefault();
    const userMessage = inputRef.current.value.trim(); // Get user's message
    if (!userMessage) return;
    inputRef.current.value = ""; // Clear the input

    // Step 1: Add the user's message to the chat
    setChatHistory((history) => [
      ...history,
      { role: "user", text: userMessage },
    ]);

    // Step 2: If escalation keywords are found, open Chatwoot and stop
    if (checkEscalation(userMessage)) {
      openChatwootWidget(); // Open live chat for human help
      setTimeout(() => {
        setChatHistory((history) => [
          ...history,
          {
            role: "model",
            text: "I’m connecting you to a live agent now. Please use the chat window that just opened.",
          },
        ]);
      }, 600);
      return; // Stop here — don't call AI
    }

    // Step 3: Show "Processing..." placeholder while AI is generating a reply
    setTimeout(() => {
      setChatHistory((history) => [
        ...history,
        { role: "model", text: "Processing..." },
      ]);
    }, 600);

    // Step 4: Construct prompt with embedded system instruction
    const promptWithSystemInstruction = [
      ...chatHistory,
      {
        role: "user",
        text: `
const systemInstruction = {
  role: "system",
  content: "You are an AI assistant for Enrolweb.com. Do not reply directly to users with general conversation. Only respond with concise, focused answers strictly related to Enrolweb services. If the user's query relates to common product categories such as domains, email, e-commerce, or SSL, include relevant Enrolweb service suggestions. After each response, politely ask if the user would like to speak with a live agent."
};
:${userMessage}`,
      },
    ];

    // Step 5: Cross-sell suggestion (local, not AI-driven)
    const lower = userMessage.toLowerCase();
    let suggestion = "";

    if (lower.includes("domain")) {
      suggestion =
        "\n\n💡 You can register .com and .ng domains directly with EnrolWeb.";
    } else if (lower.includes("email")) {
      suggestion =
        "\n\n📧 We offer Zoho Mail, Google Workspace, and Microsoft 365 for professional email.";
    } else if (lower.includes("store") || lower.includes("e-commerce")) {
      suggestion =
        "\n\n🛒 Our e-commerce hosting includes WooCommerce pre-installed and ready to go!";
    } else if (lower.includes("ssl") || lower.includes("security")) {
      suggestion =
        "\n\n🔐 All plans come with free SSL, and you can upgrade to Multi-Domain SSL.";
    }

    if (suggestion) {
      setChatHistory((prev) => [...prev, { role: "model", text: suggestion }]);
    }

    // Step 6: Call the generateBotResponse function with the prompt
    generateBotResponse(promptWithSystemInstruction);
  };

  return (
    <form className="chat-form" onSubmit={handleFormSubmit}>
      <input
        ref={inputRef}
        type="text"
        placeholder="Message..."
        className="message-input"
        required
      />
      <button className="material-symbols-rounded" type="submit">
        arrow_upward
      </button>
    </form>
  );
};

export default ChatForm;
