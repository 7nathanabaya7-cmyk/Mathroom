README

---How To Run Mathroom---

1.) To run mathroom, unpack the zip file and import it to vs code
2.) To run the front-end, copy paste this command to the terminal in vscode:

cd fullstack-front
npm start

3.) To run the back-end, copy paste this to another terminal in vscode:

cd fullstack-backend
.\mvnw spring-boot:run

4.) If an error shows, run this command in your laptop/desktop terminal or powershell

Stop-Process -Id (Get-NetTCPConnection -LocalPort 8080).OwningProcess -Force

NOTE: basically that stops all processes using port 8080

---How To Use The Application---

>===Registration===<

1.) Open the app
2.) Click on Register on the top right
3.) Enter the details
4.) Click register

NOTE: to register as a student, a teacher must first create a classroom to let you join a classroom and create an account.

>===Login===<

1.) Open the app
2.) Click on Login
3.) Enter the details
4.) Press login

>===Creating A Classroom===< (For Teachers)

1.) Login to your teacher account.
2.) If you have not made an account yet, you should be able to see a classroom creation block
3.) Follow the instructions on the screen

>===Joining A Classroom===< (For Students)

1.) Register as usual in the student role
2.) Enter the code your teacher has given you
3.) You should automatically joined in the classroom once you press register

>===Answering a Module===<

1.) Login as a student
2.) Press on Continue My Path
3.) You should be able to answer your questions

>===Checking your profile===<

1.) Press profile
ye thats it

>===Delete Account===<

1.) Press profile
2.) Press Delete