import { AssistantConsole } from "@/components/assistant-console";
import { PageHeader } from "@/components/ui";

export default function AssistantPage() {
  return (
    <>
      <PageHeader
        eyebrow="LOCAL AGENT / Windows"
        title="本地发布助手"
        description="运行在运营电脑上的真实浏览器执行器：使用本机登录会话填写编辑器，并在最终发布前停下。"
      />
      <AssistantConsole />
    </>
  );
}
