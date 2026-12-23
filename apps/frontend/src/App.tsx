import { Card, Layout, Typography } from "antd";
import { healthResponseSchema, type HealthResponse } from "@controlar/shared";

const exampleHealth: HealthResponse = healthResponseSchema.parse({
  status: "ok",
  timestamp: new Date().toISOString(),
});

export default function App(): React.JSX.Element {
  return (
    <Layout className="app-shell">
      <main>
        <Card title="controlAR" className="welcome-card">
          <Typography.Paragraph>
            React, Ant Design, and the shared validation package are ready.
          </Typography.Paragraph>
          <Typography.Text type="secondary">
            API status: {exampleHealth.status}
          </Typography.Text>
        </Card>
      </main>
    </Layout>
  );
}
