import type { ReactNode } from "react";
import { GovAffairsWorkbenchView, RbacIamConsoleView } from "./AdminGovTemplates";
import { AgentDesktopStudioView, DesktopDbStudioView } from "./AgentDesktopTemplates";
import { CrmRevenuePipelineView, CrmSupportDeskView } from "./CrmTemplates";
import { DevDocsPlaygroundView, ProductLandingView } from "./MarketingDocsTemplates";
import { CloudOpsHubView, DataOpsStudioView } from "./MiddlePlatformTemplates";
import { MiniRetailOrderView, MiniServiceBookingView } from "./MiniAppTemplates";
import { AppFintechAssistantView, AppMobileOfficeView } from "./MobileAppTemplates";
import { SaasBillingSettingsView, SaasIssueTrackerView } from "./SaasTemplates";
import { ATLAS_TEMPLATES, FLAGSHIP_TEMPLATES } from "./meta";

export { ATLAS_TEMPLATES, FLAGSHIP_TEMPLATES };

export function renderTemplateScene(
  id: string,
  options?: { isThumb?: boolean }
): ReactNode {
  const isThumb = Boolean(options?.isThumb);

  switch (id) {
    // 1. 中台
    case "dataops-studio":
      return <DataOpsStudioView isThumb={isThumb} />;
    case "cloud-ops-hub":
      return <CloudOpsHubView isThumb={isThumb} />;
    // 2. 后台与政务
    case "rbac-iam-console":
      return <RbacIamConsoleView isThumb={isThumb} />;
    case "gov-affairs-workbench":
      return <GovAffairsWorkbenchView isThumb={isThumb} />;
    // 3. SaaS
    case "saas-issue-tracker":
      return <SaasIssueTrackerView isThumb={isThumb} />;
    case "saas-billing-settings":
      return <SaasBillingSettingsView isThumb={isThumb} />;
    // 4. CRM
    case "crm-revenue-pipeline":
      return <CrmRevenuePipelineView isThumb={isThumb} />;
    case "crm-support-desk":
      return <CrmSupportDeskView isThumb={isThumb} />;
    // 5. 官网与文档
    case "product-landing":
      return <ProductLandingView isThumb={isThumb} />;
    case "dev-docs-playground":
      return <DevDocsPlaygroundView isThumb={isThumb} />;
    // 6. Agent 桌面端
    case "agent-desktop-studio":
      return <AgentDesktopStudioView isThumb={isThumb} />;
    case "desktop-db-studio":
      return <DesktopDbStudioView isThumb={isThumb} />;
    // 7. 移动 App
    case "app-mobile-office":
      return <AppMobileOfficeView isThumb={isThumb} />;
    case "app-fintech-assistant":
      return <AppFintechAssistantView isThumb={isThumb} />;
    // 8. 小程序
    case "mini-retail-order":
      return <MiniRetailOrderView isThumb={isThumb} />;
    case "mini-service-booking":
      return <MiniServiceBookingView isThumb={isThumb} />;
    default:
      return <DataOpsStudioView isThumb={isThumb} />;
  }
}
