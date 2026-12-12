# Gjurmimi dhe verifikimi i faturave të biznesit

[![Node.js](https://img.shields.io/badge/Node.js-22+-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Hardhat](https://img.shields.io/badge/Hardhat-2.30-F7C52A)](https://hardhat.org/)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.24-363636)](https://soliditylang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev/)

<table border="0">
 <tr>
    <td style="width:300px; vertical-align:middle; text-align:center;">
      <img src="https://upload.wikimedia.org/wikipedia/commons/e/e1/University_of_Prishtina_logo.svg" 
           alt="University Logo" 
           style="width:250px; height:auto;" />
    </td>
    <td style="vertical-align:middle; padding-left:20px;">
      <h2><strong>Universiteti i Prishtinës</strong></h2>
      <h3>Fakulteti i Inxhinierisë Elektrike dhe Kompjuterike</h3>
      <p>Inxhinieri Kompjuterike dhe Softuerike</p>
      <p><strong>Lënda:</strong> Teknologjitë Blockchain</p>
      <p><strong>Profesor:</strong> Vehbi Neziri </p>
      <p><strong>Studentet:</strong> Anjeza Sfishta, Erza Merovci dhe Fortesa Cena </p>
    </td>
 </tr>
</table>

---

Aplikacion i descentralizuar për të regjistruar faturat, për të gjurmuar ciklin e tyre të statusit dhe për të verifikuar integritetin e dokumentit PDF. Biznesi publikon në blockchain vetëm hash-in SHA-256 dhe metadata minimale; PDF-ja ruhet përmes IPFS/Pinata.

## Përmbajtja

- [Çfarë bën projekti](#çfarë-bën-projekti)
- [Funksionalitetet kryesore](#funksionalitetet-kryesore)
- [Arsitektura](#arsitektura)
- [Hapat e fillimit](#hapat-e-fillimit)
- [Konfigurimi](#konfigurimi)
- [Përdorimi](#përdorimi)
- [Pamje nga aplikacioni](#pamje-nga-aplikacioni)
- [Testimi](#testimi)
- [Demo me 5 fatura](#demo-me-5-fatura)
- [Siguria](#siguria)

## Çfarë bën projekti

Projekti i lejon palëve të një fature të:

- regjistrojnë një PDF dhe të ruajnë hash-in SHA-256 në blockchain;
- shohin statusin aktual dhe historinë e auditueshme;
- ndryshojnë statusin sipas rregullave të kontratës;
- verifikojnë nëse një PDF është identik me dokumentin e regjistruar;
- ruajnë dokumentet jashtë blockchain-it përmes IPFS/Pinata;
- indeksojnë eventet e smart kontratave përmes API REST.

Hash-i i dokumentit garanton integritetin e tij, por vetë PDF-ja nuk futet në blockchain.

## Funksionalitetet kryesore

- Regjistrim i faturës me shumën, monedhën, marrësin dhe hash-in e PDF-së.
- Verifikim hash-i:
  - PDF i pandryshuar: rezultat valid.
  - PDF i ndryshuar: rezultat invalid.
- Cikli i statusit:
  - `Regjistruar -> Dërguar -> Pranuar -> Paguar`
  - `Dërguar -> Kontestuar`
  - `Kontestuar -> Pranuar` ose `Anuluar`
  - `Anuluar` në finalizuar.
- Vetëm biznesi issuer-i mund të dërgojë dhe, për statuset e lejuara, të anulojë faturën.
- Vetëm marrësi i fiksuar në faturë mund ta pranojë, kontestojë ose shënojë si të paguar.
- Historiku i çdo ndryshimi statusi ruhet on-chain.
- Lidhje me MetaMask dhe suport për Hardhat local ose Sepolia.

## Arkitektura

```text
Browser + React + Ethers + MetaMask
                |
                +--> Smart contracts (Hardhat / EVM)
                |
                +--> Express API / IPFS (Pinata)
```

### Komponentët

| Komponent | Përdorimi |
|---|---|
| `contracts/InvoiceRegistry.sol` | Regjistron faturat, hash-et dhe marrëdhënien me workflow-in |
| `contracts/InvoiceWorkflow.sol` | Kontrollon statuset, autorizimin dhe historikun |
| `frontend/` | Ndërfaqja React/Vite dhe integrimi me MetaMask |
| `backend/` | API REST, indeksim eventesh dhe ngarkim në Pinata |
| `scripts/deploy.js` | Deploy i dy kontratave dhe konfigurim i workflow-it |
| `scripts/seed-demo.js` | Krijon 5 fatura demo dhe disa rrjedha statusi |
| `test/` | Testet Hardhat për kontratat |

## Hapat e fillimit

### Kërkesat

- Node.js 22 ose më i ri
- npm
- MetaMask
- IPFS/Pinata JWT vetëm për ngarkim real PDF-je

### Instalimi

```bash
npm install
nvm use 22.24.0
npm run compile
npm test
```

### 1. Nis blockchain-un lokal

```bash
npm run node
```

Në një terminal të ri:

```bash
npm run deploy:local
```

Deploy-i krijon `deployments/localhost.json` dhe lidh `InvoiceRegistry` me `InvoiceWorkflow`.

### 2. Konfiguro backend-in

Kopjo shembullin:

```bash
copy backend\.env.example backend\.env
```

Për Hardhat localhost:

```dotenv
PORT=3001
RPC_URL=http://127.0.0.1:8545
REGISTRY_ADDRESS=<adresa nga deployments/localhost.json>
WORKFLOW_ADDRESS=<adresa nga deployments/localhost.json>
DEPLOYMENT_BLOCK=0
CORS_ORIGIN=http://localhost:5173
PINATA_JWT=
```

Nise API-në:

```bash
npm run backend:dev
```

### 3. Konfiguro frontend-in

Kopjo shembullin:

```bash
copy frontend\.env.example frontend\.env.local
```

Për Hardhat localhost:

```dotenv
VITE_REGISTRY_ADDRESS=<adresa e InvoiceRegistry>
VITE_WORKFLOW_ADDRESS=<adresa e InvoiceWorkflow>
VITE_API_URL=http://localhost:3001
VITE_RPC_URL=http://127.0.0.1:8545
VITE_CHAIN_ID=31337
```

Nise ndërfaqen:

```bash
npm run frontend:dev
```

Hap:

```text
http://localhost:5173
```

### 4. Konfiguro MetaMask-in

Shto network-in Hardhat:

| Parametri | Vlera |
|---|---|
| Network name | Hardhat Local |
| RPC URL | `http://127.0.0.1:8545` |
| Chain ID | `31337` |
| Currency symbol | `ETH` |

Importo në MetaMask një private key testues nga Hardhat. Mos përdor këta çelësa në mainnet.

## Konfigurimi

Rregullat kryesore të kodit janë:

- `hardhat.config.js` konfiguron network-et local dhe Sepolia.
- Root `.env` ruan vetëm konfigurimin e deployimit Sepolia dhe duhet të përmbajë private key të testit vetëm lokalisht.
- `backend/.env` përdoret nga API-ja dhe përmban adresat e kontratave, RPC-në dhe PINATA JWT.
- `frontend/.env.local` përdoret nga Vite dhe përmban adresat e kontratave dhe chain ID.

Çështjet lokale mund të lidhen me MetaMask dhe backend në Chain ID-të e ndryshme.

### Deploy në Sepolia

Vendos në root `.env`:

```dotenv
SEPOLIA_RPC_URL=<RPC URL>
DEPLOYER_PRIVATE_KEY=<test wallet private key>
```

Pastaj:

```bash
npm run deploy:sepolia
```

Vendos adresat e krijuara në `deployments/sepolia.json` te `backend/.env` dhe `frontend/.env.local`. Për `VITE_RPC_URL` përdor një endpoint Sepolia dhe vendos `VITE_CHAIN_ID=11155111`.

Mos komito `.env`, private keys ose JWT secrets në Git.

## Përdorimi

### Ndërfaqja

1. Lidhe MetaMask.
2. Zgjidh issuer dhe recipient me adresa të ndryshme.
3. Në **Krijo faturë**, ngarko PDF, vendos marrësin, shumën dhe monedhën.
4. Aplikacioni llogarit hash-in SHA-256 dhe kërkon transaksionin on-chain.
5. Ndrysho statusin nga **Detajet e faturës** sipas rolit të llogarisë.
6. Në **Verifikim**, ngarko një PDF për të krahasuar hash-in me kontratën.

### API

Backend-i pranon kërkesa në portën `3001`:

```text
GET /api/health
GET /api/invoices
GET /api/events
GET /api/invoices/:id/history
GET /api/addresses/:address/invoices
POST /api/storage
```

Shembull:

```bash
curl http://localhost:3001/api/health
curl http://localhost:3001/api/invoices
```

## Pamje nga aplikacioni

### Përmbledhja e faturave

![Përmbledhja e dashboard-it](docs/screenshots/01-permbledhje.png)

Dashboard-i tregon numrin e përgjithshëm të faturave, statuset aktive, përqindjen e kontestimeve dhe pagesave, aktivitetin sipas muajve dhe tabelën e faturave të fundit.

### Krijimi i një fature

![Forma për regjistrimin e faturës](docs/screenshots/02-regjistro-fature.png)

Në këtë pamje përdoruesi zgjidh PDF-në, vendos adresën e marrësit, shumën dhe monedhën. Aplikacioni krijon parapamjen dhe llogarit hash-in SHA-256 para transaksionit.

### Historia e statusit

![Historia e statusit të faturës](docs/screenshots/03-historia-fatures.png)

Pamja e detajeve shfaq statusin aktual dhe historikun e ndryshimeve on-chain. Çdo veprim përfshin statusin e ri, llogarinë që bëri ndryshimin, kohën dhe arsyen e mundshme.

**Historia e auditimit:** Çdo ndryshim statusi ruhet në blockchain si historik i auditueshëm dhe shfaqet në faqen Historia.

### Verifikimi i PDF-së

![Tre rezultate verifikimi të PDF-së](docs/screenshots/04-verifikimi-tre-rezultate.png)

Në këtë pamje ngarkohet një PDF për krahasim me hash-in e regjistruar në kontratë. Dokumenti i pandryshuar jep rezultat valid, ndërsa PDF-ja e modifikuar jep rezultat invalid.

Demonstrimi përmban tre verifikime:

1. `INV-0006`: PDF-i i pandryshuar i faturës jep rezultat **Valid**.
2. `INV-0003`: një PDF që nuk i përket faturës jep rezultat **Invalid**.
3. `INV-0004`: një dokument i modifikuar jep rezultat **Invalid**.

Rezultatet ruhen lokalisht në shfletues dhe tregojnë faturën, wallet-in, hash-in e PDF-së, hash-in e blockchain-ut, rezultatin dhe kohën e verifikimit.

## Testimi

```bash
npm run compile
npm test
npm run build
```

Testet ekzistuese kontrollojnë kontratat, përfshirë regjistrimin e faturës, statuset, autorizimet dhe eventet. Frontend-i provohet më tej manualisht nëpërmjet MetaMask.

### Skenari i pranimit

1. Krijo 5 fatura dhe regjistro të paktën 3 verifikime.
2. Krijo një kontestim dhe regjistro arsyen.
3. Ndrysho `Regjistruar -> Dërguar -> Pranuar -> Paguar` në një faturë.
4. Ndrysho një faturë në `Kontestuar`.
5. Provo një PDF të pandryshuar dhe një PDF të modifikuar.
6. Verifiko që PDF i modifikuar dështon dhe nuk ndryshon adresën, faturën ose hash-in on-chain.

Vetëm palët e faturës mund të bëjnë veprime statusi. Të dhënat e historikut ruhen edhe si evente dhe mund të lexohen nga kontrata.

## Demo me 5 fatura

Seeder-i demo kërkon hardhat local, një deployim të ri dhe një PINATA JWT:

```bash
npm run node
npm run deploy:local
npm run demo:seed
```

Seeder-i krijon:

- 5 fatura demo;
- 1 kontestim;
- një faturë të paguar;
- dokumente PDF lokale në `demo/documents/`;
- një skedar të modifikuar për testimin e verifikimit negativ.

Jashtë sandbox-it lokal, seeder-i nuk duhet ekzekutuar kundër një rrjeti ku ka të dhëna reale.

## Siguria

- Dokumenti PDF nuk futet në blockchain.
- Hash-i konfirmohet lokalisht me SHA-256 para ngarkimit.
- Smart kontrata kufizon veprimet sipas issuer-it dhe recipient-it.
- Backend-i verifikon formatin PDF dhe përputhshmërinë e hash-it para ngarkimit IPFS.
- Nuk ekspozohen private key ose PINATA JWT.
