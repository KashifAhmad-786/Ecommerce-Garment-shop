import express from 'express';
import { GoogleGenAI } from '@google/genai';

const router = express.Router();

// Retrieve API key from environment variable
const apiKey = process.env.GEMINI_API_KEY;

let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
} else {
  console.warn('GEMINI_API_KEY is not set in environment variables.');
}

// @route   POST /api/chat
// @desc    Send a message to the AI chatbot and get response with context
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message) {
      return res.status(400).json({ success: false, error: 'Message is required' });
    }

    // Try to initialize on-the-fly if it wasn't initialized before
    if (!ai) {
      const activeKey = process.env.GEMINI_API_KEY || apiKey;
      if (activeKey) {
        ai = new GoogleGenAI({ apiKey: activeKey });
      }
    }

    if (!ai) {
      return res.status(500).json({
        success: false,
        error: 'Gemini API key is not configured. Please add it to your .env file.',
      });
    }

    const systemInstruction = 
      "You are the Aura Garments Virtual Assistant, a friendly, professional AI designed to help users with sizing, product recommendations, style tips, and order queries. " +
      "Keep your responses concise, stylish, and polite (max 2-3 sentences unless explaining steps). Feel free to use appropriate emojis. " +
      "If the user talks in Urdu, Hindi, or Roman Urdu/Hindi (e.g. 'ye product kitne ka h', 'kese ho', 'salam'), respond in friendly Roman Urdu or Urdu/Hindi as appropriate. " +
      "Guide them politely. Keep in mind we sell premium organic apparel like T-Shirts, Jackets, and Accessories. " +
      "Do not make up fake promotions. If asked about prices or specifics, tell them to check the 'Products' section or browse the collection.";

    // Initialize chat session with history and config
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      history: history || [],
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    // Send the message to the model
    const response = await chat.sendMessage({ message });
    
    // Retrieve the updated history to return back to the client
    const updatedHistory = await chat.getHistory();

    res.json({
      success: true,
      text: response.text,
      history: updatedHistory,
    });
  } catch (error: any) {
    console.error('Error in chat API:', error);
    res.status(500).json({
      success: false,
      error: 'An error occurred while communicating with the AI. Please try again.',
      details: error.message,
    });
  }
});

export default router;
