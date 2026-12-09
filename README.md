# Chat IRC temps réel – React & Node.js

Application de messagerie de type IRC réalisée en équipe à Epitech (janvier – février 2024).

## Stack

- **Client** : React, socket.io-client
- **Serveur** : Node.js, Express, Socket.IO, MongoDB (Mongoose), middleware d'authentification

## Fonctionnalités

- Création de channels, rejoindre / quitter un channel, liste des utilisateurs d'un channel
- Messages en temps réel et messages privés
- Recherche de channels, profil utilisateur
- Routes d'administration

## Ma contribution (Zeyu HOU)

Environ la moitié des commits (52 / 109) : API de messages privés, création et jonction de channels, liste des utilisateurs par channel, recherche, profil utilisateur, ainsi qu'une grande partie de l'interface React et des corrections de bugs côté serveur.

---

## Notes d'origine

#### 1.user@host:~/epitech/IRC/irc-client$ npm start
#### 2.user@host:~/epitech/IRC/irc-server$ npm run watch

###### --------------------------------- Connection -----------------------------------------------

###### user-connected

###### send-message

###### message-broadcast

###### message-received

###### message-sented

###### sudo kill -9 $(sudo lsof -t -i:4000)

