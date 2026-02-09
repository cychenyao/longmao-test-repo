import React, { useMemo, useState } from "react";
import {
  Card,
  Col,
  ConfigProvider,
  Layout,
  Row,
  Space,
  Statistic,
  Switch,
  Table,
  Tag,
  Typography,
  theme
} from "antd";
import {
  DollarOutlined,
  ShoppingOutlined,
  UserOutlined,
  CreditCardOutlined,
  SunOutlined,
  MoonOutlined,
  TrophyOutlined
} from "@ant-design/icons";
import ReactECharts from "echarts-for-react";
import { channelMix, monthlySales, topProducts } from "./data/salesData";

const { Header, Content } = Layout;

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

const number = new Intl.NumberFormat("en-US");

const kpiFromData = (data) => {
  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0);
  const totalOrders = data.reduce((sum, item) => sum + item.orders, 0);
  const totalCustomers = data.reduce((sum, item) => sum + item.customers, 0);
  return {
    totalRevenue,
    totalOrders,
    totalCustomers,
    avgOrderValue: totalRevenue / totalOrders
  };
};

const kpi = kpiFromData(monthlySales);

const columns = [
  {
    title: "排名",
    key: "rank",
    width: 80,
    render: (_, __, index) => {
      const colors = ["gold", "silver", "#cd7f32", "default"];
      const icons = [
        <TrophyOutlined style={{ color: "#FFD700" }} />,
        <TrophyOutlined style={{ color: "#C0C0C0" }} />,
        <TrophyOutlined style={{ color: "#CD7F32" }} />,
        null
      ];
      return (
        <Space>
          {icons[index]}
          <span style={{ fontWeight: 600 }}>#{index + 1}</span>
        </Space>
      );
    }
  },
  {
    title: "产品",
    dataIndex: "name",
    key: "name"
  },
  {
    title: "收入",
    dataIndex: "revenue",
    key: "revenue",
    render: (value) => currency.format(value)
  },
  {
    title: "订单",
    dataIndex: "orders",
    key: "orders",
    render: (value) => number.format(value)
  },
  {
    title: "环比增长",
    dataIndex: "growth",
    key: "growth",
    render: (value) => (
      <Tag color={value > 10 ? "green" : "blue"}>{value}%</Tag>
    )
  }
];

const Dashboard = ({ darkMode, onToggle }) => {
  const { token } = theme.useToken();

  const revenueOption = useMemo(
    () => ({
      tooltip: { trigger: "axis" },
      grid: { left: 24, right: 24, top: 40, bottom: 24, containLabel: true },
      xAxis: {
        type: "category",
        data: monthlySales.map((item) => item.month)
      },
      yAxis: {
        type: "value",
        axisLabel: {
          formatter: (value) => `$${value / 1000}k`
        }
      },
      series: [
        {
          name: "收入",
          data: monthlySales.map((item) => item.revenue),
          type: "line",
          smooth: true,
          areaStyle: { opacity: 0.18 },
          symbol: "circle",
          symbolSize: 8
        }
      ]
    }),
    []
  );

  const ordersOption = useMemo(
    () => ({
      tooltip: { trigger: "axis" },
      grid: { left: 24, right: 24, top: 40, bottom: 24, containLabel: true },
      xAxis: {
        type: "category",
        data: monthlySales.map((item) => item.month)
      },
      yAxis: { type: "value" },
      series: [
        {
          name: "订单数",
          data: monthlySales.map((item) => item.orders),
          type: "bar",
          barWidth: 18,
          itemStyle: { borderRadius: [8, 8, 0, 0] }
        }
      ]
    }),
    []
  );

  const channelOption = useMemo(
    () => ({
      tooltip: { trigger: "item" },
      legend: { bottom: 0 },
      series: [
        {
          name: "渠道占比",
          type: "pie",
          radius: ["45%", "70%"],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 8 },
          label: { show: false },
          emphasis: { label: { show: true, fontSize: 14 } },
          data: channelMix
        }
      ]
    }),
    []
  );

  return (
    <Layout style={{ minHeight: "100vh", background: token.colorBgLayout }}>
      <Header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 24px",
          height: "auto",
          lineHeight: "normal",
          background: darkMode ? "#001529" : "#1890ff"
        }}
      >
        <Space direction="vertical" size={0} style={{ padding: "16px 0" }}>
          <Typography.Title 
            level={4} 
            style={{ 
              margin: 0, 
              color: "white",
              fontSize: "20px"
            }}
          >
            销售数据看板
          </Typography.Title>
          <Typography.Text style={{ color: "rgba(255,255,255,0.85)", fontSize: "12px" }}>
            最新数据更新时间 08:30
          </Typography.Text>
        </Space>
        <Space>
          {darkMode ? (
            <MoonOutlined style={{ color: "white", fontSize: 16 }} />
          ) : (
            <SunOutlined style={{ color: "white", fontSize: 16 }} />
          )}
          <Typography.Text style={{ color: "white" }}>
            {darkMode ? "深色" : "浅色"}模式
          </Typography.Text>
          <Switch checked={darkMode} onChange={onToggle} />
        </Space>
      </Header>
      <Content style={{ padding: "24px" }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={6}>
            <Card hoverable>
              <Statistic
                title="总收入"
                value={kpi.totalRevenue}
                prefix={<DollarOutlined style={{ color: "#52c41a" }} />}
                formatter={(value) => currency.format(value)}
              />
              <Tag color="green">+12.4% 本月</Tag>
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card hoverable>
              <Statistic
                title="总订单"
                value={kpi.totalOrders}
                prefix={<ShoppingOutlined style={{ color: "#1890ff" }} />}
                formatter={(value) => number.format(value)}
              />
              <Tag color="blue">+8.1% 本月</Tag>
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card hoverable>
              <Statistic
                title="活跃客户"
                value={kpi.totalCustomers}
                prefix={<UserOutlined style={{ color: "#722ed1" }} />}
                formatter={(value) => number.format(value)}
              />
              <Tag color="purple">+6.7% 本月</Tag>
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card hoverable>
              <Statistic
                title="客单价"
                value={kpi.avgOrderValue}
                precision={2}
                prefix={<CreditCardOutlined style={{ color: "#faad14" }} />}
                formatter={(value) => currency.format(value)}
              />
              <Tag color="gold">+2.3% 本月</Tag>
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col xs={24} lg={16}>
            <Card title="收入趋势">
              <ReactECharts
                option={revenueOption}
                style={{ height: 300 }}
                theme={darkMode ? "dark" : undefined}
              />
            </Card>
          </Col>
          <Col xs={24} lg={8}>
            <Card title="渠道占比">
              <ReactECharts
                option={channelOption}
                style={{ height: 300 }}
                theme={darkMode ? "dark" : undefined}
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col xs={24} lg={12}>
            <Card title="订单趋势">
              <ReactECharts
                option={ordersOption}
                style={{ height: 280 }}
                theme={darkMode ? "dark" : undefined}
              />
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card title="热销产品排行">
              <Table
                columns={columns}
                dataSource={topProducts}
                pagination={false}
                size="middle"
              />
            </Card>
          </Col>
        </Row>
      </Content>
    </Layout>
  );
};

const App = () => {
  const [darkMode, setDarkMode] = useState(false);
  const algorithm = darkMode ? theme.darkAlgorithm : theme.defaultAlgorithm;

  return (
    <ConfigProvider theme={{ algorithm }}>
      <Dashboard darkMode={darkMode} onToggle={setDarkMode} />
    </ConfigProvider>
  );
};

export default App;
