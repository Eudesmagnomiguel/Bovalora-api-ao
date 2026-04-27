import express from "express";
import axios from "axios";
import * as XLSX from "xlsx";
import cors from "cors";
import https from "https";

const httpsAgent = new https.Agent({ rejectUnauthorized: false });

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const URL =
  "https://www.bodiva.ao/reports/controllers/excel/Export/ResumoMercados.php";

async function fetchBodivaData() {
  const response = await axios.get(URL, {
    responseType: "arraybuffer",
    httpsAgent,
  });

  const workbook = XLSX.read(response.data, { type: "buffer" });

  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];

  const jsonData = XLSX.utils.sheet_to_json(sheet, { range: 1 });

  return jsonData;
}

app.get("/", async (_req, res) => {
  res.json({
    status: "online",
    message: "BODIVA API TypeScript 🚀",
  });
});

app.get("/mercados", async (_req, res) => {
  try {
    const data = await fetchBodivaData();

    res.json({
      total: data.length,
      data,
    });
  } catch (error: any) {
    res.status(500).json({
      error: error.message,
    });
  }
});

app.get("/ativos/:nome", async (req, res) => {
  try {
    const { nome } = req.params;
    const data: any[] = await fetchBodivaData();

    const filtered = data.filter((item) =>
      JSON.stringify(item).toLowerCase().includes(nome.toLowerCase())
    );

    res.json({
      query: nome,
      total: filtered.length,
      data: filtered,
    });
  } catch (error: any) {
    res.status(500).json({
      error: error.message,
    });
  }
});

app.get("/resumo", async (_req, res) => {
  try {
    const data: any[] = await fetchBodivaData();

    res.json({
      total_instrumentos: data.length,
      preview: data.slice(0, 5),
    });
  } catch (error: any) {
    res.status(500).json({
      error: error.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
