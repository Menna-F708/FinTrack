import { useEffect, useState } from "react";
import Cardoverview from "../Componenet/Cardsoverview";
import Tablesummary from "../Componenet/Table";
import Lines from "../Charts/Linechart";
import HeaderClean from "../Componenet/Header";
import PieChart from "../Charts/Piechartexpense";
import { deleteTransaction, getTransactions } from "../api";
import "../App.css";

export default function Overview() {
  const [searchTerm, setSearchTerm] = useState("");
  const [income, setIncome] = useState(0);
  const [expense, setExpense] = useState(0);
  const [balance, setBalance] = useState(0);
  const [data, setData] = useState([]);

  useEffect(() => {
    let active = true;

    getTransactions().then((result) => {
      if (!active) return;
      let totalIncome = 0;
      let totalExpense = 0;

      result.forEach((item) => {
        if (item.type?.toLowerCase() === "income")
          totalIncome += Number(item.Price);
        else if (item.type?.toLowerCase() === "expense")
          totalExpense += Number(item.Price);
      });

      setData(result);
      setIncome(totalIncome);
      setExpense(totalExpense);
      setBalance(totalIncome - totalExpense);
    });

    return () => {
      active = false;
    };
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteTransaction(id);
      setData((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      console.error("Could not delete transaction:", error);
    }
  };

  return (
    <div className="Overview">
      <>
        <HeaderClean searchTerm={searchTerm} setSearchTerm={setSearchTerm} />

        <div className="all">
          <div className="cardoverview">
            <Cardoverview income={income} expense={expense} balance={balance} />
          </div>

          <div className="Charts">
            <div className="lineChart">
              <Lines />
            </div>

            <div className="pieChart">
              <PieChart />
            </div>
          </div>
          <div className="table">
            {" "}
            <Tablesummary
              searchTerm={searchTerm}
              data={data}
              onDelete={handleDelete}
            />
          </div>
        </div>
      </>
    </div>
  );
}
