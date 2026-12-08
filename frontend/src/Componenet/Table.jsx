import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Box,
  Typography,
  useMediaQuery,
  useTheme,
  Card,
  CardContent,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { useTranslation } from "react-i18next";
import "../App.css";
export default function Tablesummary({
  filter = "all", 
  searchTerm = "",
  data: propData = [],
  onDelete,
}) {
  const [data, setData] = useState([]);
  const { t } = useTranslation();

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("lg"));

  useEffect(() => {
    setData(propData);
  }, [propData]);

  const search = searchTerm.toLowerCase().trim();

  const filteredData = data.filter((item) => {
    if (!search) return filter === "all" || item.type?.toLowerCase() === filter;

    const combined =
      `${item.Nametranszction} ${item.Category} ${item.type} ${item.Notes} ${item.Price} ${item.date}`.toLowerCase();
 
    return (
      (filter === "all" || item.type?.toLowerCase() === filter) &&
      combined.includes(search)
    );
  });

  const typeStyle = (type) => ({
    display: "inline-block",
    padding: "3px 8px",
    borderRadius: "6px",
    backgroundColor:
      type?.toLowerCase() === "income"
        ? "var(--income)"
        : type?.toLowerCase() === "expense"
          ? "var(--expense)"
          : "transparent",
    color:
      type?.toLowerCase() === "expense"
        ? "var(--on-expense)"
        : "var(--on-accent)",
    fontWeight: "bold",
    textTransform: "capitalize",
  });
  const tableBg = "var(--surface)";
  const textColor = "var(--text)";
  return (
    <Box className="ff" sx={{ width: "100%", mt: { xs: 3, md: 4 } }}>
      {isMobile ? (
        <Box display="flex" flexDirection="column" gap={2}>
          {filteredData.map((item) => (
            <Card
              className="table"
              key={item.id}
              sx={{ background: "var(--surface)", color: "var(--text)" }}
            >
              <CardContent>
                <Typography>
                  <b>{t("date")}:</b> {item.date}
                </Typography>
                <Typography>
                  <b>{t("title")}:</b> {item.Nametranszction}
                </Typography>
                <Typography>
                  <b>{t("price")}:</b> {item.Price}
                </Typography>
                <Typography>
                  <b>{t("category")}:</b> {item.Category}
                </Typography>
                <Typography sx={{ wordBreak: "break-word" }}>
                  <b>{t("Notes")}:</b> {item.Notes}
                </Typography>

                <Box mt={1}>
                  <span style={typeStyle(item.type)}>{item.type || "-"}</span>
                </Box>

                <Box textAlign="right" mt={1}>
                  <IconButton
                    onClick={() => onDelete(item.id)}
                    sx={{ color: "var(--accent)" }}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          ))}

          {filteredData.length === 0 && (
            <Typography textAlign="center" color="var(--text)">
              {t("noResults")}
            </Typography>
          )}
        </Box>
      ) : (
        <TableContainer
          component={Paper}
          sx={{ backgroundColor: tableBg, overflowX: "auto" }}
        >
          <Table sx={{ minWidth: 650 }}>
            <TableHead>
              <TableRow sx={{ borderBottom: "2px solid var(--border)" }}>
                <TableCell sx={{ color: textColor }}>{t("date")}</TableCell>
                <TableCell sx={{ color: textColor }} align="center">
                  {t("title")}
                </TableCell>
                <TableCell sx={{ color: textColor }} align="center">
                  {t("price")}
                </TableCell>
                <TableCell sx={{ color: textColor }} align="center">
                  {t("category")}
                </TableCell>
                <TableCell sx={{ color: textColor }} align="center">
                  {t("Notes")}
                </TableCell>
                <TableCell sx={{ color: textColor }} align="center">
                  {t("Type")}
                </TableCell>
                <TableCell />
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredData.map((item) => (
                <TableRow
                  key={item.id}
                  sx={{ borderBottom: "2px solid var(--border)" }}
                >
                  <TableCell sx={{ color: "var(--text)" }}>{item.date}</TableCell>

                  <TableCell sx={{ color: "var(--text)" }} align="center">
                    {item.Nametranszction}
                  </TableCell>

                  <TableCell sx={{ color: "var(--text)" }} align="center">
                    {item.Price}
                  </TableCell>

                  <TableCell sx={{ color: "var(--text)" }} align="center">
                    {item.Category}
                  </TableCell>

                  <TableCell sx={{ color: "var(--text)" }} align="center">
                    {item.Notes}
                  </TableCell>

                  <TableCell align="center">
                    <span style={typeStyle(item.type)}>{item.type || "-"}</span>
                  </TableCell>

                  <TableCell align="center">
                    <IconButton
                      onClick={() => onDelete(item.id)}
                      sx={{ color: "var(--accent)" }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}

              {filteredData.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ color: "var(--text)" }}>
                    {t("noResults")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
