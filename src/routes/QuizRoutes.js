import { Router } from "express";
import { quizController } from "../controller/Quiz/QuizController.js";


const quizRouter = Router();

quizRouter.post("/quiz", quizController.enviarQuiz);

export default quizRouter;