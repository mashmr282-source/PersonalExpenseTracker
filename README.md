Personal Expense Tracker

Overview

The Personal Expense Tracker is a mobile application developed using React Native, Expo, TypeScript, and SQLite. It helps users record and manage their daily expenses using a local database.

Features

Add new expenses with a title, amount, and category.

View all saved expenses.

Update existing expenses.

Delete expenses.

Search expenses by title.

Filter expenses by category.

View total spending based on the selected category and search results.

Store expense records locally using SQLite.

Technologies Used

React Native

Expo

TypeScript

Expo SQLite

Expo Router

Project Structure

PersonalExpenseTracker/
├── src/
│   ├── app/
│   │   ├── _layout.tsx
│   │   └── index.tsx
│   └── db/
│       └── database.ts
├── Output_Screens/
└── README.md

Installation and Setup

Clone or download this repository.

Open the project folder in Visual Studio Code.

Install the project dependencies:

npm install

Install Expo SQLite:

npx expo install expo-sqlite

Start the application:

npx expo start

Scan the QR code using Expo Go to run the application on your mobile device.

Database

The application uses a local SQLite database named expenses.db.

The expenses table contains the following columns:

Column

Description

id

Unique expense ID

title

Expense title

amount

Expense amount

category

Expense category

date

Expense date

Expense Categories

Food

Transport

Bills

Other

Screenshots

Application output screenshots are stored in the Output_Screens folder.

Practical Information

Module: Mobile Application Development
Practical: Tutorial 08 – Local Relational Storage with SQLite
Academic Year: 2024/2025 (Semester 2)
Department: Statistics & Computer Science, University of Kelaniya