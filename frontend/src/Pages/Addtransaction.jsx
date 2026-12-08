import { useCallback, useEffect, useState } from "react";
import Tablesummary from "../Componenet/Table";
import Filter from "../Componenet/TransactionFilter";
import HeaderClean from "../Componenet/Header";
import { deleteTransaction, getTransactions } from "../api";
import "../App.css";
export default function Addtransaction() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");
  const [data, setData] = useState([]);
  const [income, setIncome] = useState(0);
  const [expense, setExpense] = useState(0);

  const fetchData = useCallback(async () => {
    const res = await getTransactions();
    let totalIncome = 0;
    let totalExpense = 0;

    res.forEach((item) => {
      if (item.type?.toLowerCase() === "income")
        totalIncome += Number(item.Price);
      else if (item.type?.toLowerCase() === "expense")
        totalExpense += Number(item.Price);
    });

    setData(res);
    setIncome(totalIncome);
    setExpense(totalExpense);
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteTransaction(id);
    } catch (error) {
      console.error("Could not delete transaction:", error);
    }
    fetchData();
  };

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="Overview">
      <HeaderClean searchTerm={searchTerm} setSearchTerm={setSearchTerm} />

      <div className="toolbar">
        <div className="toolbar-badges">
          <h3
            style={{
              backgroundColor: "var(--income)",
              color: "var(--on-accent)",
              padding: "12px 15px",
              borderRadius: "12px",
              fontSize: "15px",
            }}
          >
            Income: {income}
          </h3>
          <h3
            style={{
              backgroundColor: "var(--expense)",
              color: "var(--on-expense)",
              padding: "12px 15px",
              borderRadius: "12px",
              fontSize: "15px",
            }}
          >
            Expense: {expense}
          </h3>
        </div>
        <Filter filter={filter} setFilter={setFilter} />
      </div>

      <div className="table">
        <Tablesummary
          filter={filter}
          data={data}
          searchTerm={searchTerm}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}
