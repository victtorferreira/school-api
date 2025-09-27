# 📚 API de Alocação de Salas (AdonisJS)

Este projeto foi desenvolvido como parte de um desafio técnico para criação de uma **API em Node.js utilizando AdonisJS**, que gerencia **alunos, professores, salas e alocações**.

---

## 🚀 Tecnologias utilizadas
- [Node.js](https://nodejs.org/)
- [AdonisJS](https://adonisjs.com)
- [PostgreSQL](https://www.postgresql.org/)
- [Insomnia](https://insomnia.rest/) para testes de rotas

---

## ⚙️ Funcionalidades

- 👨‍🎓 CRUD de **alunos**
- 👨‍🏫 CRUD de **professores**
- 🏫 CRUD de **salas**
- 📌 **Alocação** e **remoção** de alunos em salas
- 🔍 Consultas:
  - Alunos de uma sala
  - Salas em que um aluno está alocado

---

## 📋 Regras de Negócio
- Cada sala tem **capacidade** máxima e **disponibilidade**.
- Um aluno não pode ser alocado mais de uma vez na mesma sala.
- O professor só pode alocar alunos em salas criadas por ele.
- Consultas retornam as informações completas do aluno, professor e sala.

---

## 🔧 Como rodar o projeto

### 1️⃣ Clonar repositório
```bash
git clone https://github.com/seu-usuario/school-api.git
cd school-api
