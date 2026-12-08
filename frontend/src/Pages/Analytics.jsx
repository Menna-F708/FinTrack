import Cardsoverview from "../Componenet/Cardsoverview";
import Barcart from "../Charts/Barchart";
import Linechart from "../Charts/Linechart";
import Piechart from "../Charts/Piechartexpense";
import "./Analytics.css";

export default function Analytics() {
  return (
    <div className="analytics-container">
      <div className="cards-section">
        <Cardsoverview />
      </div>

      <div className="charts-section">
        <div className="bar-line-charts">
          <Barcart />
          <Linechart />
        </div>
        <div className="pie-chart">
          <Piechart />
        </div>
      </div>
    </div>
  );
}
