# Youtube link : https://www.youtube.com/watch?v=pWSU7YR0zKs
# How to migrate MongoDB to Oracle Autonomous Database
This demo is about to migrate your existing mongodb application (in local or in cloud) to Oracle Autonomous Database (AJD).
For any issues/clarifications, send out an email to shivinvijai@gmail.com

# How to use this repo?
1. Git clone
2. cd todo-app
3. npm update
4. node server.js
5. http://localhost:3000

Check your .env files on both todo-app and migration-cli folders. you need to edit your database endpoints.

6. cd ../migration-cli
7. Update your .env file
8. Edit line number of 14 of migrate.js to update your target collection name
9. npm update
10. node migrate.js

Now you will see your collections getting migrated to your Oracle Autonomous Database

11. Edit your AJD endpoint in your to-do application
12. Start to-do app again
