package com.quizcentral.backend.config;

import com.quizcentral.backend.entity.*;
import com.quizcentral.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final QuizRepository quizRepository;
    private final UserRepository userRepository;

    @Autowired
    public DataInitializer(QuizRepository quizRepository, UserRepository userRepository) {
        this.quizRepository = quizRepository;
        this.userRepository = userRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        // Check if data already exists
        if (quizRepository.count() > 0) {
            return; // Data already loaded
        }

        // Create default user
        User mockUser = new User("mock_user", "mock@example.com");
        userRepository.save(mockUser);

        // Create sample quiz 1 - JavaScript Fundamentals
        Quiz jsQuiz = new Quiz();
        jsQuiz.setTitle("JavaScript Fundamentals");
        jsQuiz.setDescription("Test your knowledge of JavaScript basics, syntax, and core concepts.");
        jsQuiz.setCategory("JavaScript");
        jsQuiz.setDifficulty(Difficulty.MEDIUM);
        jsQuiz.setDuration(15);

        // Add questions to JavaScript quiz
        Question q1 = new Question();
        q1.setQuestionText("What is the correct way to declare a variable in JavaScript?");
        q1.setOptions(Arrays.asList("var myVar;", "variable myVar;", "v myVar;", "declare myVar;"));
        q1.setCorrectAnswer(0);
        q1.setExplanation("The 'var' keyword is used to declare variables in JavaScript.");
        jsQuiz.addQuestion(q1);

        Question q2 = new Question();
        q2.setQuestionText("Which method is used to add an element to the end of an array?");
        q2.setOptions(Arrays.asList("append()", "push()", "add()", "insert()"));
        q2.setCorrectAnswer(1);
        q2.setExplanation("The push() method adds one or more elements to the end of an array.");
        jsQuiz.addQuestion(q2);

        Question q3 = new Question();
        q3.setQuestionText("What does the '===' operator do in JavaScript?");
        q3.setOptions(Arrays.asList("Assigns a value", "Compares values only", "Compares values and types", "Checks if undefined"));
        q3.setCorrectAnswer(2);
        q3.setExplanation("The '===' operator performs strict comparison, checking both value and type.");
        jsQuiz.addQuestion(q3);

        quizRepository.save(jsQuiz);

        // Create sample quiz 2 - React Basics
        Quiz reactQuiz = new Quiz();
        reactQuiz.setTitle("React Basics");
        reactQuiz.setDescription("Fundamental concepts of React including components, props, and state.");
        reactQuiz.setCategory("React");
        reactQuiz.setDifficulty(Difficulty.MEDIUM);
        reactQuiz.setDuration(20);

        Question r1 = new Question();
        r1.setQuestionText("What is JSX in React?");
        r1.setOptions(Arrays.asList("JavaScript XML", "Java Syntax Extension", "JavaScript Extension", "JSON XML"));
        r1.setCorrectAnswer(0);
        r1.setExplanation("JSX stands for JavaScript XML, allowing you to write HTML-like syntax in JavaScript.");
        reactQuiz.addQuestion(r1);

        Question r2 = new Question();
        r2.setQuestionText("How do you pass data to a React component?");
        r2.setOptions(Arrays.asList("Through state", "Through props", "Through context", "Through refs"));
        r2.setCorrectAnswer(1);
        r2.setExplanation("Props (properties) are used to pass data from parent to child components.");
        reactQuiz.addQuestion(r2);

        Question r3 = new Question();
        r3.setQuestionText("Which hook is used to manage state in functional components?");
        r3.setOptions(Arrays.asList("useEffect", "useState", "useContext", "useReducer"));
        r3.setCorrectAnswer(1);
        r3.setExplanation("useState is the primary hook for managing local component state in functional components.");
        reactQuiz.addQuestion(r3);

        quizRepository.save(reactQuiz);

        // Create sample quiz 3 - General Programming
        Quiz generalQuiz = new Quiz();
        generalQuiz.setTitle("Programming Fundamentals");
        generalQuiz.setDescription("Basic programming concepts that apply across different languages.");
        generalQuiz.setCategory("General Knowledge");
        generalQuiz.setDifficulty(Difficulty.EASY);
        generalQuiz.setDuration(10);

        Question g1 = new Question();
        g1.setQuestionText("What is an algorithm?");
        g1.setOptions(Arrays.asList("A programming language", "A step-by-step procedure for solving a problem", "A type of data structure", "A software framework"));
        g1.setCorrectAnswer(1);
        g1.setExplanation("An algorithm is a finite sequence of well-defined instructions for solving a problem.");
        generalQuiz.addQuestion(g1);

        Question g2 = new Question();
        g2.setQuestionText("What does 'DRY' stand for in programming?");
        g2.setOptions(Arrays.asList("Don't Repeat Yourself", "Data Repository Yield", "Dynamic Resource Yielding", "Direct Resource Yielding"));
        g2.setCorrectAnswer(0);
        g2.setExplanation("DRY stands for 'Don't Repeat Yourself', a principle aimed at reducing code duplication.");
        generalQuiz.addQuestion(g2);

        quizRepository.save(generalQuiz);

        // Create sample quiz 4 - Advanced JavaScript
        Quiz advancedJsQuiz = new Quiz();
        advancedJsQuiz.setTitle("Advanced JavaScript Concepts");
        advancedJsQuiz.setDescription("Challenging questions about closures, prototypes, async programming, and ES6+ features.");
        advancedJsQuiz.setCategory("JavaScript");
        advancedJsQuiz.setDifficulty(Difficulty.HARD);
        advancedJsQuiz.setDuration(25);

        Question aj1 = new Question();
        aj1.setQuestionText("What is a closure in JavaScript?");
        aj1.setOptions(Arrays.asList(
            "A function that returns another function",
            "A function with access to variables in its outer scope",
            "A function that is immediately invoked",
            "A function that is bound to an object"
        ));
        aj1.setCorrectAnswer(1);
        aj1.setExplanation("A closure is a function that has access to variables in its outer (enclosing) scope even after the outer function returns.");
        advancedJsQuiz.addQuestion(aj1);

        Question aj2 = new Question();
        aj2.setQuestionText("Which of these is the correct way to handle promises?");
        aj2.setOptions(Arrays.asList("promise.then().catch()", "promise.catch().then()", "promise.finally().then()", "promise.resolve().catch()"));
        aj2.setCorrectAnswer(0);
        aj2.setExplanation("The correct chaining order is .then() for success handling followed by .catch() for error handling.");
        advancedJsQuiz.addQuestion(aj2);

        quizRepository.save(advancedJsQuiz);

        System.out.println("✅ Sample data has been initialized successfully!");
        System.out.println("📊 Created " + quizRepository.count() + " quizzes");
        System.out.println("👤 Created " + userRepository.count() + " user(s)");
    }
}
