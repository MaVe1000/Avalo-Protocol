# 🌍 Avalo Protocol

Avalo Protocol es una infraestructura de asistencia social programable construida sobre la red Stellar utilizando smart contracts en Soroban.

El proyecto busca demostrar que la ayuda social puede ser:

- Programable en lugar de burocrática
- Transparente sin sacrificar privacidad
- Resiliente ante baja conectividad
- Ejecutable en horas en lugar de semanas

---

## 🤝 Proyecto Colaborativo

Este es un proyecto grupal desarrollado por un equipo de **5 integrantes** durante el:

🎓 Bootcamp Impacta de Stellar

* Martha Lagunas;
* Delfina Corradini;
* Sol Gayarín;
* Verónica Rebolleda;
* Ricardo Pintos.

El objetivo del bootcamp fue crear soluciones reales de impacto social utilizando infraestructura blockchain abierta.

---

## 🎯 Problema que aborda

En América Latina, la asistencia social enfrenta desafíos estructurales:

- Procesos burocráticos lentos
- Falta de trazabilidad
- Intermediación costosa
- Exclusión financiera
- Dependencia de conectividad estable

Avalo propone una alternativa:

Asistencia social programable y auditable  
Sin exposición de identidad personal  
Con ejecución automatizada  

---

## 🧠 Enfoque del MVP

El MVP está diseñado para implementarse junto a una ONG que opere en contextos de vulnerabilidad en Argentina.

Objetivo:

- Validar infraestructura en entorno real
- Medir eficiencia operativa
- Evaluar adopción

---

## 🧱 Arquitectura

El sistema separa identidad y finanzas:

Identidad → Off-chain  
Transacciones → On-chain  

Flujo:

Beneficiario  
↓  
Wallet simplificada  
↓  
Backend custodial  
↓  
Smart Contract (Soroban)  
↓  
Red Stellar (liquidación + auditoría)

---

## ⚙️ Componentes

### Activo Social

Se emite un crédito digital de asistencia que:

- No es especulativo
- Puede tener vencimiento
- Tiene uso restringido

---

### Smart Contract (Soroban)

Permite:

- Distribución programable
- Restricción por categoría de comercio
- Fecha de expiración
- Uso condicionado

---

### Wallet Simplificada

Diseñada para usuarios no cripto-native.

Funciones:

- Ver saldo disponible
- Ver vencimiento
- Realizar pagos con QR
- Retirar fondos
- Operar en contextos de baja conectividad

---

### Dashboard ONG

Permite:

- Asignar fondos
- Monitorear uso
- Reducir fricción operativa

---

### Panel de Auditoría Pública

Muestra:

- Transacciones agregadas
- Uso de fondos
- Estado de distribución

Sin exponer datos personales.

---

## 📊 Métricas de Validación

El MVP mide:

- Tiempo de distribución
- Número de transacciones on-chain
- Tasa de uso efectivo
- Reducción de fricción operativa
- Adopción por comercios

---

## 📱 Frontend

Construido con:

- Next.js
- Tailwind
- Arquitectura mobile-first
- PWA ready

Diseñado para:

- Simplicidad
- Inclusión
- Contextos de baja alfabetización digital

---

## 🌐 Impacto Esperado

Avalo busca demostrar que la asistencia social puede evolucionar hacia modelos:

- Programables
- Transparentes
- Escalables
- Centrados en la dignidad del usuario

---

## 🚀 Estado

Actualmente en fase MVP.

Preparado para pilotos con:

- ONGs
- Municipios
- Programas de inclusión financiera

---

## 📜 Licencia

MIT


---

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
