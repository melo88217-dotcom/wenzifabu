import { AccountManager } from "@/components/account-manager";
import { PageHeader } from "@/components/ui";
import { repository } from "@/lib/server/repository-instance";

export const dynamic = "force-dynamic";

export default async function AccountsPage() {
  const data = await repository.getSnapshot();

  return (
    <>
      <PageHeader
        eyebrow="ACCOUNTS / 本地会话"
        title="平台账号"
        description="平台密码和完整 Cookie 不进入服务器；网页端仅保存账号标识、权限和连接状态。"
      />
      <AccountManager initialAccounts={data.platformAccounts} />
    </>
  );
}
