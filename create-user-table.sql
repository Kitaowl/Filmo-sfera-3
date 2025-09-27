CREATE DATABASE IF NOT EXISTS filmosfera;
USE filmosfera;

-- Tabela użytkowników
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    login VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    imie VARCHAR(50),
    nazwisko VARCHAR(50),
    data_utworzenia TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela filmów
CREATE TABLE IF NOT EXISTS movies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tytul VARCHAR(255) NOT NULL,
    rezyser VARCHAR(100),
    rok_produkcji INT,
    gatunek VARCHAR(50),
    opis TEXT,
    obraz VARCHAR(255),
    uzytkownik_id INT,
    data_dodania TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (uzytkownik_id) REFERENCES users(id)
);