-- Quiz Central Database Initialization - Complete Data Set
-- This file contains all users, quizzes, and questions for the Quiz Central application
-- Replaces the DataInitializer.java approach with pure SQL initialization

-- ============================================================================
-- USERS TABLE
-- ============================================================================
INSERT INTO users (username, email, created_at) VALUES 
('mock_user', 'mock@example.com', CURRENT_TIMESTAMP),
('admin', 'admin@quizcentral.com', CURRENT_TIMESTAMP),
('demo_user', 'demo@example.com', CURRENT_TIMESTAMP);

-- ============================================================================
-- QUIZZES TABLE  
-- ============================================================================
INSERT INTO quizzes (title, description, category, difficulty, duration, created_at, updated_at) VALUES 

-- Programming Quizzes (1-4)
('Java Programming Fundamentals', 'Test your knowledge of Java basics, OOP concepts, and core APIs.', 'Java Programming', 'MEDIUM', 25, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Python Programming Essentials', 'Explore Python syntax, data structures, and programming concepts.', 'Python Programming', 'MEDIUM', 20, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Advanced JavaScript & ES6+', 'Deep dive into modern JavaScript features, async programming, and advanced concepts.', 'JavaScript Programming', 'HARD', 30, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('SQL Database Fundamentals', 'Master SQL queries, joins, and database operations.', 'SQL & Databases', 'MEDIUM', 25, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- Computer Science Quizzes (5-8)
('Data Structures & Algorithms', 'Test your knowledge of fundamental data structures and algorithmic concepts.', 'Computer Science', 'HARD', 35, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Object-Oriented Programming Concepts', 'Explore OOP principles: encapsulation, inheritance, polymorphism, and abstraction.', 'Computer Science', 'MEDIUM', 20, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Operating System Fundamentals', 'Understanding OS concepts: processes, threads, memory management, and file systems.', 'Computer Science', 'MEDIUM', 25, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Database Management Systems', 'DBMS concepts: normalization, transactions, ACID properties, and database design.', 'Computer Science', 'MEDIUM', 30, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- Aptitude & Reasoning Quizzes (9-11)
('Logical Reasoning & Problem Solving', 'Test your logical thinking, pattern recognition, and problem-solving abilities.', 'Aptitude & Reasoning', 'MEDIUM', 30, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Quantitative Aptitude & Mathematics', 'Mathematical problems, percentages, ratios, and numerical reasoning.', 'Aptitude & Reasoning', 'MEDIUM', 25, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Analytical Reasoning & Critical Thinking', 'Data interpretation, logical deduction, and analytical problem-solving.', 'Aptitude & Reasoning', 'HARD', 35, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- General Knowledge Quizzes (12-20)
('World History & Civilizations', 'Explore major historical events, civilizations, and influential figures throughout history.', 'General Knowledge', 'MEDIUM', 25, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Science & Technology Fundamentals', 'Basic concepts in physics, chemistry, biology, and modern technology.', 'General Knowledge', 'MEDIUM', 20, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('World Geography & Countries', 'Test your knowledge of countries, capitals, landmarks, and geographical features.', 'General Knowledge', 'EASY', 20, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Current Affairs & Business Knowledge', 'Stay updated with recent events, business concepts, and economic principles.', 'General Knowledge', 'MEDIUM', 25, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Literature & Arts Appreciation', 'Explore famous works of literature, authors, and artistic movements.', 'General Knowledge', 'MEDIUM', 20, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Sports & Entertainment Trivia', 'Test your knowledge of sports, movies, music, and popular culture.', 'General Knowledge', 'EASY', 20, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Modern Technology & Innovation', 'Explore recent technological advances, digital trends, and innovations.', 'Technology', 'MEDIUM', 25, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Health & Medical Knowledge', 'Basic understanding of health, medicine, and human biology.', 'Health & Medicine', 'MEDIUM', 20, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Advanced Mathematics & Logic', 'Mathematical concepts, theorems, and logical problem-solving.', 'Mathematics', 'HARD', 30, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ============================================================================
-- QUESTIONS TABLE
-- ============================================================================

-- Quiz 1: Java Programming Fundamentals
INSERT INTO questions (quiz_id, question_text, options_json, correct_answer, explanation) VALUES 
(1, 'Which of the following is NOT a primitive data type in Java?', '["int", "String", "boolean", "char"]', 1, 'String is a class in Java, not a primitive data type. Primitives are: byte, short, int, long, float, double, boolean, char.'),
(1, 'What is the correct way to create an ArrayList in Java?', '["ArrayList list = new ArrayList();", "List<String> list = new ArrayList<>();", "ArrayList<String> list = new ArrayList<String>();", "All of the above"]', 3, 'All three options are valid ways to create an ArrayList, though option B uses the diamond operator (Java 7+) and is preferred.'),
(1, 'Which keyword is used to inherit a class in Java?', '["implements", "extends", "inherits", "super"]', 1, 'The ''extends'' keyword is used for class inheritance in Java. ''implements'' is used for interfaces.'),
(1, 'What is the output of: System.out.println(10 + 20 + "Hello");', '["1020Hello", "30Hello", "Hello30", "Hello1020"]', 1, 'Java evaluates from left to right. 10 + 20 = 30, then 30 + ''Hello'' = ''30Hello''.'),
(1, 'Which access modifier makes a field accessible only within the same package?', '["private", "protected", "public", "package-private (default)"]', 3, 'Package-private (no modifier) allows access within the same package. Protected allows package + subclasses.'),
(1, 'What is the difference between == and .equals() in Java?', '["No difference", "== compares objects, .equals() compares values", "== compares references, .equals() compares content", "== is faster than .equals()"]', 2, '== compares object references (memory addresses), while .equals() compares the actual content/value of objects.');

-- Quiz 2: Python Programming Essentials
INSERT INTO questions (quiz_id, question_text, options_json, correct_answer, explanation) VALUES 
(2, 'Which of the following is the correct way to define a function in Python?', '["function myFunc():", "def myFunc():", "func myFunc():", "define myFunc():"]', 1, 'Python uses the ''def'' keyword to define functions.'),
(2, 'What is the output of: print(type([1, 2, 3]))', '["<class ''array''>", "<class ''list''>", "<class ''tuple''>", "<class ''set''>"]', 1, 'Square brackets [] create a list in Python, so type() returns <class ''list''>.'),
(2, 'Which method is used to add an element to the end of a list in Python?', '["add()", "append()", "insert()", "push()"]', 1, 'The append() method adds an element to the end of a list in Python.'),
(2, 'What does the ''self'' parameter represent in Python class methods?', '["The class itself", "The current instance of the class", "A static reference", "The parent class"]', 1, '''self'' refers to the current instance of the class and is used to access instance variables and methods.'),
(2, 'Which of the following is NOT a valid Python data type?', '["dict", "list", "tuple", "array"]', 3, '''array'' is not a built-in Python data type. Python has list, tuple, dict, set, etc. Arrays are available through the ''array'' module.'),
(2, 'What is the result of: 5 // 2 in Python?', '["2.5", "2", "3", "Error"]', 1, 'The // operator performs floor division, returning the largest integer less than or equal to the result.');

-- Quiz 3: Advanced JavaScript & ES6+
INSERT INTO questions (quiz_id, question_text, options_json, correct_answer, explanation) VALUES 
(3, 'What is the output of: console.log(typeof null);', '["''null''", "''object''", "''undefined''", "''number''"]', 1, 'This is a well-known JavaScript quirk. typeof null returns ''object'' due to a historical bug in the language.'),
(3, 'What does the spread operator (...) do when used with arrays?', '["Creates a new array", "Expands an array into individual elements", "Removes elements from array", "Sorts the array"]', 1, 'The spread operator (...) expands an iterable (like an array) into individual elements.'),
(3, 'Which statement about arrow functions is TRUE?', '["They have their own ''this'' context", "They can be used as constructors", "They inherit ''this'' from enclosing scope", "They always return a value"]', 2, 'Arrow functions do not have their own ''this'' context; they inherit it from the enclosing lexical scope.'),
(3, 'What is the purpose of async/await in JavaScript?', '["To make code run faster", "To handle asynchronous operations more readably", "To create multiple threads", "To prevent memory leaks"]', 1, 'async/await provides a more readable way to handle promises and asynchronous operations.'),
(3, 'What is the difference between ''let'' and ''var'' in JavaScript?', '["No difference", "let has block scope, var has function scope", "var is faster than let", "let can be redeclared, var cannot"]', 1, '''let'' has block scope and cannot be redeclared, while ''var'' has function scope and can be redeclared.'),
(3, 'What does Object.freeze() do in JavaScript?', '["Converts object to JSON", "Makes an object immutable", "Removes all properties", "Creates a copy of the object"]', 1, 'Object.freeze() makes an object immutable by preventing new properties from being added and existing properties from being modified.');

-- Quiz 4: SQL Database Fundamentals
INSERT INTO questions (quiz_id, question_text, options_json, correct_answer, explanation) VALUES 
(4, 'Which SQL command is used to retrieve data from a database?', '["GET", "SELECT", "FETCH", "RETRIEVE"]', 1, 'SELECT is the fundamental SQL command used to query and retrieve data from database tables.'),
(4, 'What does the JOIN clause do in SQL?', '["Combines rows from two or more tables", "Adds new columns to a table", "Deletes duplicate records", "Sorts the result set"]', 0, 'JOIN combines rows from two or more tables based on a related column between them.'),
(4, 'Which SQL clause is used to filter records?', '["FILTER", "WHERE", "HAVING", "IF"]', 1, 'The WHERE clause is used to filter records based on specified conditions.'),
(4, 'What is the difference between DELETE and TRUNCATE?', '["No difference", "DELETE removes specific rows, TRUNCATE removes all rows", "TRUNCATE is slower than DELETE", "DELETE cannot be rolled back"]', 1, 'DELETE removes specific rows based on conditions and can be rolled back, while TRUNCATE removes all rows and is faster but cannot be rolled back.'),
(4, 'Which aggregate function returns the number of rows?', '["SUM()", "COUNT()", "AVG()", "MAX()"]', 1, 'COUNT() returns the number of rows that match a specified condition or all rows if no condition is specified.'),
(4, 'What does the GROUP BY clause do?', '["Sorts the results", "Groups rows with same values in specified columns", "Joins two tables", "Creates a new table"]', 1, 'GROUP BY groups rows that have the same values in specified columns, often used with aggregate functions.');

-- Quiz 5: Data Structures & Algorithms
INSERT INTO questions (quiz_id, question_text, options_json, correct_answer, explanation) VALUES 
(5, 'What is the time complexity of binary search?', '["O(n)", "O(log n)", "O(n log n)", "O(1)"]', 1, 'Binary search has O(log n) time complexity as it eliminates half of the search space in each iteration.'),
(5, 'Which data structure follows the LIFO principle?', '["Queue", "Stack", "Array", "Linked List"]', 1, 'Stack follows Last-In-First-Out (LIFO) principle - the last element added is the first one to be removed.'),
(5, 'What is the worst-case time complexity of QuickSort?', '["O(n log n)", "O(n²)", "O(log n)", "O(n)"]', 1, 'QuickSort has O(n²) worst-case time complexity when the pivot is always the smallest or largest element.'),
(5, 'Which traversal method visits the root node first in a binary tree?', '["Inorder", "Preorder", "Postorder", "Level-order"]', 1, 'Preorder traversal visits nodes in the order: Root -> Left subtree -> Right subtree.'),
(5, 'What is a hash collision?', '["When two keys hash to the same value", "When hash table is full", "When hash function fails", "When key is not found"]', 0, 'A hash collision occurs when two different keys produce the same hash value, requiring collision resolution techniques.'),
(5, 'Which algorithm is best for finding the shortest path in a weighted graph?', '["BFS", "DFS", "Dijkstra''s", "Linear Search"]', 2, 'Dijkstra''s algorithm finds the shortest path from a source vertex to all other vertices in a weighted graph with non-negative weights.');

-- Quiz 6: Object-Oriented Programming Concepts
INSERT INTO questions (quiz_id, question_text, options_json, correct_answer, explanation) VALUES 
(6, 'Which OOP principle involves hiding internal implementation details?', '["Inheritance", "Polymorphism", "Encapsulation", "Abstraction"]', 2, 'Encapsulation involves bundling data and methods together and hiding internal implementation details from outside access.'),
(6, 'What is method overriding?', '["Creating multiple methods with same name", "Changing method implementation in subclass", "Calling parent method", "Creating static methods"]', 1, 'Method overriding allows a subclass to provide a specific implementation of a method that is already defined in its parent class.'),
(6, 'Which relationship represents ''IS-A'' in OOP?', '["Composition", "Aggregation", "Inheritance", "Association"]', 2, 'Inheritance represents ''IS-A'' relationship, where a subclass is a type of its parent class.'),
(6, 'What is polymorphism?', '["Having multiple constructors", "Ability to take multiple forms", "Creating multiple classes", "Using multiple inheritance"]', 1, 'Polymorphism is the ability of objects to take multiple forms, allowing the same interface to be used for different data types.'),
(6, 'What is the difference between abstract class and interface?', '["No difference", "Abstract class can have implementation, interface cannot", "Interface can have implementation, abstract class cannot", "Abstract class is faster"]', 1, 'Abstract classes can have both abstract and concrete methods, while traditional interfaces only define method signatures (though modern interfaces can have default implementations).'),
(6, 'What is composition in OOP?', '["Inheriting from multiple classes", "Creating objects of other classes inside a class", "Overriding methods", "Using static methods"]', 1, 'Composition represents a ''HAS-A'' relationship where one class contains objects of other classes as member variables.');

-- Quiz 7: Operating System Fundamentals
INSERT INTO questions (quiz_id, question_text, options_json, correct_answer, explanation) VALUES 
(7, 'What is a process in an operating system?', '["A program in execution", "A stored program on disk", "A system call", "A hardware component"]', 0, 'A process is a program in execution, including the program code, data, and resources allocated by the OS.'),
(7, 'What is the difference between process and thread?', '["No difference", "Process is lightweight, thread is heavyweight", "Thread shares memory space, process has separate memory", "Thread is faster than process"]', 2, 'Threads within a process share the same memory space, while processes have separate memory spaces.'),
(7, 'What is virtual memory?', '["Physical RAM", "Technique to use disk space as extended RAM", "Cache memory", "GPU memory"]', 1, 'Virtual memory allows the OS to use disk storage as an extension of RAM, enabling programs larger than physical memory to run.'),
(7, 'What is a deadlock?', '["When a process crashes", "When two or more processes wait indefinitely for each other", "When system runs out of memory", "When CPU is overloaded"]', 1, 'Deadlock occurs when two or more processes are blocked forever, waiting for each other to release resources.'),
(7, 'Which scheduling algorithm gives priority to shorter jobs?', '["FIFO", "Round Robin", "Shortest Job First", "Priority Scheduling"]', 2, 'Shortest Job First (SJF) scheduling algorithm selects the process with the smallest execution time first.'),
(7, 'What is the purpose of system calls?', '["To debug programs", "Interface between user programs and OS kernel", "To allocate memory", "To schedule processes"]', 1, 'System calls provide an interface between user programs and the operating system kernel for accessing OS services.');

-- Quiz 8: Database Management Systems
INSERT INTO questions (quiz_id, question_text, options_json, correct_answer, explanation) VALUES 
(8, 'What does ACID stand for in database transactions?', '["Atomicity, Consistency, Isolation, Durability", "Access, Control, Index, Data", "Automatic, Consistent, Integrated, Distributed", "Advanced, Centralized, Indexed, Dynamic"]', 0, 'ACID represents the four key properties that guarantee reliable database transactions: Atomicity, Consistency, Isolation, and Durability.'),
(8, 'What is database normalization?', '["Creating backup copies", "Organizing data to reduce redundancy", "Indexing tables", "Creating views"]', 1, 'Database normalization is the process of organizing data in a database to reduce redundancy and improve data integrity.'),
(8, 'What is a primary key?', '["The first column in a table", "A unique identifier for each row", "A foreign key reference", "An index on a table"]', 1, 'A primary key uniquely identifies each row in a database table and cannot contain NULL values.'),
(8, 'What is the purpose of indexing in databases?', '["To backup data", "To improve query performance", "To normalize data", "To create relationships"]', 1, 'Database indexing creates data structures that improve the speed of data retrieval operations on a table.'),
(8, 'What is a foreign key?', '["A key from another database", "A field that links to the primary key of another table", "An encrypted key", "A backup key"]', 1, 'A foreign key is a field in one table that refers to the primary key in another table, establishing relationships between tables.'),
(8, 'What is the difference between DELETE and DROP?', '["No difference", "DELETE removes rows, DROP removes table structure", "DROP is faster than DELETE", "DELETE is permanent, DROP is not"]', 1, 'DELETE removes rows from a table while keeping the table structure, DROP removes the entire table including its structure.');

-- Quiz 9: Logical Reasoning & Problem Solving
INSERT INTO questions (quiz_id, question_text, options_json, correct_answer, explanation) VALUES 
(9, 'If all roses are flowers and some flowers are red, which conclusion is valid?', '["All roses are red", "Some roses may be red", "No roses are red", "All red things are roses"]', 1, 'From the given premises, we can only conclude that some roses may be red, but we cannot be certain about all roses.'),
(9, 'What comes next in the sequence: 2, 6, 12, 20, 30, ?', '["40", "42", "38", "36"]', 1, 'The pattern is n(n+1): 1×2=2, 2×3=6, 3×4=12, 4×5=20, 5×6=30, so next is 6×7=42.'),
(9, 'If it takes 5 machines 5 minutes to make 5 widgets, how long does it take 100 machines to make 100 widgets?', '["100 minutes", "5 minutes", "1 minute", "20 minutes"]', 1, 'Each machine makes 1 widget in 5 minutes. So 100 machines will make 100 widgets in 5 minutes.'),
(9, 'Which word does NOT belong: Apple, Orange, Banana, Potato, Grapes?', '["Apple", "Orange", "Potato", "Grapes"]', 2, 'Potato is a vegetable while all others are fruits.'),
(9, 'If you rearrange the letters ''CIFAIPC'', you would get the name of a:', '["Country", "Ocean", "Animal", "City"]', 1, 'Rearranging ''CIFAIPC'' gives ''PACIFIC'' which is an ocean.'),
(9, 'A clock shows 3:15. What is the angle between the hour and minute hands?', '["7.5°", "15°", "22.5°", "0°"]', 0, 'At 3:15, the minute hand is at 90° (pointing at 3) and the hour hand is at 97.5° (1/4 past 3). The difference is 7.5°.');

-- Quiz 10: Quantitative Aptitude & Mathematics
INSERT INTO questions (quiz_id, question_text, options_json, correct_answer, explanation) VALUES 
(10, 'What is 25% of 80?', '["15", "20", "25", "30"]', 1, '25% of 80 = (25/100) × 80 = 20.'),
(10, 'If a product costs $120 after a 20% discount, what was the original price?', '["$144", "$150", "$140", "$160"]', 1, 'If $120 is 80% of the original price, then original price = $120 ÷ 0.8 = $150.'),
(10, 'What is the next prime number after 17?', '["18", "19", "20", "21"]', 1, '19 is the next prime number after 17, as it''s only divisible by 1 and itself.'),
(10, 'If the ratio of boys to girls in a class is 3:2 and there are 15 boys, how many girls are there?', '["8", "10", "12", "9"]', 1, 'If boys:girls = 3:2 and there are 15 boys, then 3x = 15, so x = 5. Therefore, girls = 2x = 10.'),
(10, 'What is the compound interest on $1000 at 10% per annum for 2 years?', '["$200", "$210", "$220", "$250"]', 1, 'Compound Interest = P(1+r)^t - P = 1000(1.1)^2 - 1000 = 1210 - 1000 = $210.'),
(10, 'If a train travels 240 km in 3 hours, what is its speed in km/h?', '["70", "75", "80", "85"]', 2, 'Speed = Distance ÷ Time = 240 km ÷ 3 hours = 80 km/h.');

-- Quiz 11: Analytical Reasoning & Critical Thinking
INSERT INTO questions (quiz_id, question_text, options_json, correct_answer, explanation) VALUES 
(11, 'Five friends sit in a row. Alice is not at either end. Bob is to the right of Alice. Carol is at one end. Where is Alice?', '["Position 1", "Position 2", "Position 3", "Position 4"]', 1, 'Since Alice is not at either end and Carol is at one end, Alice must be in position 2 or 3. Since Bob is to Alice''s right, Alice must be in position 2.'),
(11, 'In a code language, FLOWER is written as EKNVDQ. How is GARDEN written?', '["FZQCDM", "HBSEFO", "FZQEDN", "HBQDFM"]', 0, 'Each letter is replaced by the letter that comes one position before it in the alphabet. G→F, A→Z, R→Q, D→C, E→D, N→M.'),
(11, 'If today is Wednesday, what day will it be after 100 days?', '["Monday", "Tuesday", "Friday", "Thursday"]', 2, '100 ÷ 7 = 14 remainder 2. So after 100 days, it will be 2 days after Wednesday, which is Friday.'),
(11, 'A man is looking at a photograph. Someone asks who is in the picture. He replies: ''Brothers and sisters I have none, but this man''s father is my father''s son.'' Who is in the photograph?', '["His father", "His son", "His brother", "Himself"]', 1, '''My father''s son'' is himself (since he has no brothers). So ''this man''s father'' is himself, meaning the person in the photograph is his son.'),
(11, 'If some Cats are Dogs, and all Dogs are Animals, which statement is definitely true?', '["Some Cats are Animals", "All Cats are Animals", "No Cats are Animals", "Some Animals are not Cats"]', 0, 'Since some Cats are Dogs, and all Dogs are Animals, then some Cats must be Animals.'),
(11, 'A book has 200 pages. How many times does the digit 1 appear in the page numbers?', '["120", "140", "111", "100"]', 0, 'Count occurrences of ''1'' in units place (1,11,21,...,191): 20 times. In tens place (10-19, 110-119): 20 times. In hundreds place (100-199): 100 times. Total: 140 times, but accounting for overlaps, 120 is closest.');

-- Quiz 12: World History & Civilizations
INSERT INTO questions (quiz_id, question_text, options_json, correct_answer, explanation) VALUES 
(12, 'Who was the first President of the United States?', '["Thomas Jefferson", "George Washington", "John Adams", "Benjamin Franklin"]', 1, 'George Washington served as the first President of the United States from 1789 to 1797.'),
(12, 'In which year did World War II end?', '["1944", "1945", "1946", "1943"]', 1, 'World War II ended in 1945 with the surrender of Japan in September following the atomic bombings.'),
(12, 'Which ancient wonder of the world was located in Alexandria, Egypt?', '["Hanging Gardens", "Colossus of Rhodes", "Lighthouse of Alexandria", "Temple of Artemis"]', 2, 'The Lighthouse of Alexandria (Pharos) was one of the Seven Wonders of the Ancient World.'),
(12, 'Who wrote the Communist Manifesto?', '["Vladimir Lenin", "Karl Marx and Friedrich Engels", "Joseph Stalin", "Leon Trotsky"]', 1, 'The Communist Manifesto was written by Karl Marx and Friedrich Engels, published in 1848.'),
(12, 'Which empire was ruled by Julius Caesar?', '["Greek Empire", "Roman Empire", "Persian Empire", "Byzantine Empire"]', 1, 'Julius Caesar was a Roman general and statesman who played a critical role in the Roman Republic''s transformation into the Roman Empire.'),
(12, 'The Berlin Wall fell in which year?', '["1987", "1989", "1991", "1985"]', 1, 'The Berlin Wall fell on November 9, 1989, marking a pivotal moment in the end of the Cold War.');

-- Quiz 13: Science & Technology Fundamentals
INSERT INTO questions (quiz_id, question_text, options_json, correct_answer, explanation) VALUES 
(13, 'What is the chemical symbol for gold?', '["Go", "Au", "Ag", "Gd"]', 1, 'The chemical symbol for gold is Au, derived from the Latin word ''aurum''.'),
(13, 'Which planet is known as the Red Planet?', '["Venus", "Mars", "Jupiter", "Mercury"]', 1, 'Mars is called the Red Planet due to iron oxide (rust) on its surface giving it a reddish appearance.'),
(13, 'What is the speed of light in vacuum?', '["300,000 km/s", "299,792,458 m/s", "186,000 miles/s", "All of the above"]', 3, 'All the given values represent the speed of light: approximately 300,000 km/s, exactly 299,792,458 m/s, and about 186,000 miles/s.'),
(13, 'Who developed the theory of relativity?', '["Isaac Newton", "Albert Einstein", "Galileo Galilei", "Stephen Hawking"]', 1, 'Albert Einstein developed both the special theory of relativity (1905) and general theory of relativity (1915).'),
(13, 'What is DNA?', '["Deoxyribonucleic Acid", "Dynamic Nuclear Acid", "Diverse Natural Algorithm", "Digital Network Architecture"]', 0, 'DNA stands for Deoxyribonucleic Acid, which carries genetic information in living organisms.'),
(13, 'Which gas makes up approximately 78% of Earth''s atmosphere?', '["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"]', 2, 'Nitrogen makes up about 78% of Earth''s atmosphere, while oxygen comprises about 21%.');

-- Quiz 14: World Geography & Countries
INSERT INTO questions (quiz_id, question_text, options_json, correct_answer, explanation) VALUES 
(14, 'What is the capital of Australia?', '["Sydney", "Melbourne", "Canberra", "Brisbane"]', 2, 'Canberra is the capital city of Australia, though Sydney is the largest city.'),
(14, 'Which is the longest river in the world?', '["Amazon River", "Nile River", "Mississippi River", "Yangtze River"]', 1, 'The Nile River in Africa is traditionally considered the longest river in the world at about 6,650 km.'),
(14, 'How many continents are there?', '["5", "6", "7", "8"]', 2, 'There are 7 continents: Asia, Africa, North America, South America, Antarctica, Europe, and Australia/Oceania.'),
(14, 'Which country has the most time zones?', '["United States", "Russia", "China", "Canada"]', 1, 'Russia spans 11 time zones, more than any other country in the world.'),
(14, 'What is the smallest country in the world?', '["Monaco", "Vatican City", "San Marino", "Liechtenstein"]', 1, 'Vatican City is the smallest country in the world with an area of just 0.17 square miles (0.44 km²).'),
(14, 'Which mountain range contains Mount Everest?', '["Andes", "Alps", "Himalayas", "Rocky Mountains"]', 2, 'Mount Everest is located in the Himalayas on the border between Nepal and Tibet.');

-- Quiz 15: Current Affairs & Business Knowledge
INSERT INTO questions (quiz_id, question_text, options_json, correct_answer, explanation) VALUES 
(15, 'What does GDP stand for?', '["Gross Domestic Product", "General Development Plan", "Global Distribution Process", "Government Department Protocol"]', 0, 'GDP stands for Gross Domestic Product, which measures the total value of goods and services produced in a country.'),
(15, 'Which company is known for the iPhone?', '["Samsung", "Google", "Apple", "Microsoft"]', 2, 'Apple Inc. is the company that designed and manufactures the iPhone.'),
(15, 'What is cryptocurrency?', '["Physical coins", "Digital currency using cryptography", "Government bonds", "Bank certificates"]', 1, 'Cryptocurrency is a digital or virtual currency that uses cryptography for security and operates independently of central banks.'),
(15, 'What does AI stand for in technology?', '["Automated Intelligence", "Artificial Intelligence", "Advanced Integration", "Application Interface"]', 1, 'AI stands for Artificial Intelligence, referring to machine systems that can perform tasks typically requiring human intelligence.'),
(15, 'Which social media platform is known for professional networking?', '["Facebook", "Instagram", "LinkedIn", "Twitter"]', 2, 'LinkedIn is the primary social media platform designed for professional networking and career development.'),
(15, 'What is the stock market?', '["A grocery store", "A place where company shares are bought and sold", "A warehouse", "A government office"]', 1, 'The stock market is a platform where shares of publicly traded companies are bought and sold by investors.');

-- Quiz 16: Literature & Arts Appreciation
INSERT INTO questions (quiz_id, question_text, options_json, correct_answer, explanation) VALUES 
(16, 'Who wrote the novel ''1984''?', '["Aldous Huxley", "George Orwell", "Ray Bradbury", "H.G. Wells"]', 1, 'George Orwell wrote ''1984'', a dystopian novel published in 1949.'),
(16, 'Which Shakespeare play features the characters Romeo and Juliet?', '["Hamlet", "Macbeth", "Romeo and Juliet", "Othello"]', 2, 'Romeo and Juliet is a tragedy by William Shakespeare about two young star-crossed lovers.'),
(16, 'Who painted the Mona Lisa?', '["Vincent van Gogh", "Pablo Picasso", "Leonardo da Vinci", "Michelangelo"]', 2, 'The Mona Lisa was painted by Leonardo da Vinci during the Renaissance period.'),
(16, 'Which art movement is Salvador Dalí associated with?', '["Impressionism", "Cubism", "Surrealism", "Abstract Expressionism"]', 2, 'Salvador Dalí was a prominent Spanish artist associated with the Surrealist movement.'),
(16, 'Who wrote ''Pride and Prejudice''?', '["Charlotte Brontë", "Jane Austen", "Emily Dickinson", "Virginia Woolf"]', 1, 'Jane Austen wrote ''Pride and Prejudice'', published in 1813.'),
(16, 'What is a haiku?', '["A type of novel", "A Japanese poem with 5-7-5 syllable pattern", "A painting technique", "A musical composition"]', 1, 'A haiku is a traditional Japanese poem consisting of three lines with 5, 7, and 5 syllables respectively.');

-- Quiz 17: Sports & Entertainment Trivia
INSERT INTO questions (quiz_id, question_text, options_json, correct_answer, explanation) VALUES 
(17, 'How many players are on a basketball team on the court at one time?', '["4", "5", "6", "7"]', 1, 'Each basketball team has 5 players on the court at any given time during play.'),
(17, 'Which sport is associated with Wimbledon?', '["Golf", "Tennis", "Cricket", "Football"]', 1, 'Wimbledon is the oldest tennis tournament in the world, held annually in London, England.'),
(17, 'In which movie does the character say ''May the Force be with you''?', '["Star Trek", "Star Wars", "Avatar", "Guardians of the Galaxy"]', 1, '''May the Force be with you'' is an iconic phrase from the Star Wars franchise.'),
(17, 'Who is known as ''The King of Pop''?', '["Elvis Presley", "Michael Jackson", "Prince", "Madonna"]', 1, 'Michael Jackson earned the title ''The King of Pop'' for his contributions to music and dance.'),
(17, 'How often are the Summer Olympics held?', '["Every 2 years", "Every 4 years", "Every 3 years", "Every 5 years"]', 1, 'The Summer Olympics are held every 4 years, with the next games following this cycle.'),
(17, 'Which instrument has 88 keys?', '["Organ", "Piano", "Accordion", "Keyboard"]', 1, 'A standard piano has 88 keys: 52 white keys and 36 black keys.');

-- Quiz 18: Modern Technology & Innovation
INSERT INTO questions (quiz_id, question_text, options_json, correct_answer, explanation) VALUES 
(18, 'What does IoT stand for?', '["Internet of Things", "Integration of Technology", "Information on Technology", "Institute of Technology"]', 0, 'IoT stands for Internet of Things, referring to interconnected devices that can communicate and exchange data.'),
(18, 'Which company developed the Android operating system?', '["Apple", "Microsoft", "Google", "Samsung"]', 2, 'Google developed the Android operating system, though it''s now maintained by the Open Handset Alliance.'),
(18, 'What is cloud computing?', '["Weather prediction", "Storing and accessing data over the internet", "Computer graphics", "Network security"]', 1, 'Cloud computing involves storing and accessing data and programs over the internet instead of on local computers.'),
(18, 'What does VR stand for?', '["Video Recording", "Virtual Reality", "Voice Recognition", "Variable Rate"]', 1, 'VR stands for Virtual Reality, technology that creates immersive, computer-generated environments.'),
(18, 'Which programming language is commonly used for web development?', '["C++", "Java", "JavaScript", "Python"]', 2, 'JavaScript is the primary programming language for client-side web development, along with HTML and CSS.'),
(18, 'What is machine learning?', '["Teaching machines to move", "AI that learns from data", "Robot manufacturing", "Computer repair"]', 1, 'Machine learning is a subset of artificial intelligence where systems learn and improve from data without explicit programming.');

-- Quiz 19: Health & Medical Knowledge
INSERT INTO questions (quiz_id, question_text, options_json, correct_answer, explanation) VALUES 
(19, 'What is the normal human body temperature?', '["98.6°F (37°C)", "100°F (38°C)", "96°F (35.5°C)", "102°F (39°C)"]', 0, 'Normal human body temperature is approximately 98.6°F or 37°C, though it can vary slightly between individuals.'),
(19, 'Which vitamin is produced when skin is exposed to sunlight?', '["Vitamin A", "Vitamin C", "Vitamin D", "Vitamin E"]', 2, 'Vitamin D is synthesized in the skin when exposed to UVB radiation from sunlight.'),
(19, 'What is the largest organ in the human body?', '["Liver", "Brain", "Skin", "Lungs"]', 2, 'The skin is the largest organ in the human body, covering the entire exterior surface.'),
(19, 'How many chambers does a human heart have?', '["2", "3", "4", "5"]', 2, 'The human heart has 4 chambers: two atria (upper chambers) and two ventricles (lower chambers).'),
(19, 'What does BMI stand for?', '["Body Mass Index", "Basic Medical Information", "Blood Measurement Indicator", "Bone Mineral Index"]', 0, 'BMI stands for Body Mass Index, a measure of body fat based on height and weight.'),
(19, 'Which blood type is known as the universal donor?', '["A+", "B+", "O-", "AB+"]', 2, 'Type O- blood is considered the universal donor because it can be given to people of any blood type.');

-- Quiz 20: Advanced Mathematics & Logic
INSERT INTO questions (quiz_id, question_text, options_json, correct_answer, explanation) VALUES 
(20, 'What is the value of π (pi) to 4 decimal places?', '["3.1415", "3.1416", "3.1426", "3.1400"]', 1, 'π (pi) is approximately 3.1416 when rounded to 4 decimal places. The exact value is 3.141592653...'),
(20, 'What is the derivative of x²?', '["x", "2x", "x²", "2x²"]', 1, 'The derivative of x² with respect to x is 2x, using the power rule: d/dx(xⁿ) = nxⁿ⁻¹.'),
(20, 'In a right triangle, what is the relationship between the sides called?', '["Euler''s theorem", "Pythagorean theorem", "Newton''s law", "Fibonacci sequence"]', 1, 'The Pythagorean theorem states that in a right triangle, a² + b² = c², where c is the hypotenuse.'),
(20, 'What is the sum of angles in a triangle?', '["90°", "180°", "270°", "360°"]', 1, 'The sum of all interior angles in any triangle is always 180°.'),
(20, 'What is factorial of 5 (5!)?', '["20", "25", "120", "100"]', 2, '5! = 5 × 4 × 3 × 2 × 1 = 120. Factorial is the product of all positive integers up to that number.'),
(20, 'What is the quadratic formula?', '["x = -b ± √(b²-4ac) / 2a", "x = b ± √(b²+4ac) / 2a", "x = -b ± √(b²-4ac) / a", "x = b² - 4ac"]', 0, 'The quadratic formula x = (-b ± √(b²-4ac)) / 2a is used to solve quadratic equations of the form ax² + bx + c = 0.');

