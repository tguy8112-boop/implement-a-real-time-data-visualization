import * as d3 from 'd3-array';
import * as moment from 'moment';
import { WebSocket } from 'ws';

interface IDataPoint {
  timestamp: number;
  value: number;
}

interface IRealTimeData {
  timestamp: number;
  data: IDataPoint[];
}

class RealTimeDataVisualizer {
  private ws: WebSocket;
  private data: IDataPoint[] = [];
  private visualizationContainer: HTMLElement;

  constructor(containerId: string, wsUrl: string) {
    this.visualizationContainer = document.getElementById(containerId);
    this.ws = new WebSocket(wsUrl);

    this.ws.onmessage = (event) => {
      const data: IRealTimeData = JSON.parse(event.data);
      this.addData(data);
      this.updateVisualization();
    };
  }

  private addData(data: IRealTimeData) {
    this.data = this.data.concat(data.data);
    this.data = this.data.slice(-100); // keep last 100 data points
  }

  private updateVisualization() {
    const xScale = d3.scaleTime()
      .domain([moment().subtract(10, 'seconds'), moment()])
      .range([0, this.visualizationContainer.offsetWidth]);

    const yScale = d3.scaleLinear()
      .domain([0, 100])
      .range([this.visualizationContainer.offsetHeight, 0]);

    const line = d3.line<IDataPoint>()
      .x((d) => xScale(moment(d.timestamp)))
      .y((d) => yScale(d.value));

    const svg = d3.select(this.visualizationContainer)
      .append('svg')
      .attr('width', this.visualizationContainer.offsetWidth)
      .attr('height', this.visualizationContainer.offsetHeight);

    svg.selectAll('path')
      .data([this.data])
      .enter()
      .append('path')
      .attr('d', line);
  }
}

new RealTimeDataVisualizer('visualization-container', 'ws://localhost:8080/data');