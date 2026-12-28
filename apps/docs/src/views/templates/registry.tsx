import type { ReactNode } from "react";
import { INITIAL_THREADS } from "../../data/demo";
import {
  AgentWorkspaceView,
  WorkspaceInspector,
  type InspectorState,
} from "../AgentWorkspaceView";
import {
  GatewayConsoleView,
  KestrelSyncView,
  LumenSystemView,
  MorrowNotesView,
  RelayDeployView,
  SentriqMonitorView,
  TempoMusicView,
  VelaCloudView,
  YunshuAdminView,
} from "./AppTemplatesA";
import {
  CinderIdeView,
  GinkgoFilesView,
  HalyardMasterDetailView,
  KeywayLauncherView,
  LanyardEventView,
  OvertonePlayerView,
  RivetWorkspaceView,
  SableIdeView,
  TallymarkRecordsView,
  TesseraNotesView,
  TrellisSettingsView,
} from "./AppTemplatesB";
import {
  AuroraLandingView,
  BentoShowcaseView,
  EditorialReaderView,
  LoudmouthStoreView,
  PrismControlView,
  SpatialPlayerView,
  SwissGridView,
} from "./BrandTemplates";
import {
  CloudPortalView,
  CrmPipelineView,
  DispatchMailView,
  MiniRetailView,
  MobileAppWorkspaceView,
  RbacAdminView,
} from "./BusinessTemplatesP0";
import {
  ApiDocsPortalView,
  AuthPortalView,
  BillingCenterView,
  TeamImView,
} from "./BusinessTemplatesP1";
import { GovDataHubView } from "./DataHubTemplate";
import { QDataStudioView } from "./QDataTemplate";
import {
  AppAiCompanionView,
  EcommerceAdminView,
  HealthcareClinicView,
  MiniGovServiceView,
  ProjectTrackerView,
} from "./ScenarioTemplates";
import {
  GovMultiTabConsoleView,
  GovPartyPortalView,
  GovSmartWorkbenchView,
  GovUnifiedPortalView,
} from "./GovTemplates";
import {
  AureliaEqualizerView,
  AuroraSpatialView,
  BinnacleTerminalView,
  HaloSmartHomeView,
  LatticeWhiteboardView,
  LoamBotanicalView,
  NoctisTelemetryView,
  NovaFestivalView,
  PippinLearningView,
  PixelQuestView,
  QuietFolioReaderView,
} from "./ExperimentalTemplates";

/**
 * 54 Curated Zero-Duplicate Templates organized by Business Domain + Target Platforms.
 */
export { ATLAS_TEMPLATES } from "./meta";

const NOOP_INSPECTOR = () => {};
const STATIC_INSPECTOR_STATE: InspectorState = {
  applied: false,
  contextPercent: 42,
  stepsDone: 3,
  stepsTotal: 5,
};

export function renderTemplateScene(
  id: string,
  options?: {
    isThumb?: boolean;
    inspectorState?: InspectorState;
    onInspectorStateChange?: (s: InspectorState) => void;
    resetSignal?: number;
    onResetApproval?: () => void;
    showDesktopInspector?: boolean;
  }
): ReactNode {
  const {
    isThumb = false,
    inspectorState = STATIC_INSPECTOR_STATE,
    onInspectorStateChange = NOOP_INSPECTOR,
    resetSignal = 0,
    onResetApproval,
    showDesktopInspector = true,
  } = options ?? {};

  switch (id) {
    /* 5 Serious Party-Government, Data Mid-Platform & SOE Portal Templates */
    case "gov-data-hub":
      return <GovDataHubView />;
    case "qdata-studio":
      return <QDataStudioView />;
    case "ecommerce-admin":
      return <EcommerceAdminView />;
    case "healthcare-clinic":
      return <HealthcareClinicView />;
    case "project-tracker":
      return <ProjectTrackerView />;
    case "mini-gov-service":
      return <MiniGovServiceView />;
    case "app-ai-companion":
      return <AppAiCompanionView />;
    case "gov-party-portal":
      return <GovPartyPortalView />;
    case "gov-unified-portal":
      return <GovUnifiedPortalView />;
    case "gov-smart-workbench":
      return <GovSmartWorkbenchView />;
    case "gov-multi-tab-console":
      return <GovMultiTabConsoleView />;

    /* 10 New Business & Mobile Templates */
    case "cloud-portal":
      return <CloudPortalView />;
    case "crm-pipeline":
      return <CrmPipelineView />;
    case "rbac-admin":
      return <RbacAdminView />;
    case "mail-client":
      return <DispatchMailView />;
    case "mini-retail":
      return <MiniRetailView />;
    case "app-workspace":
      return <MobileAppWorkspaceView />;
    case "api-docs":
      return <ApiDocsPortalView />;
    case "billing-center":
      return <BillingCenterView />;
    case "team-im":
      return <TeamImView />;
    case "auth-portal":
      return <AuthPortalView />;

    /* 39 nite07 Cases */
    case "macos-light":
      return <KestrelSyncView />;
    case "dark-dev":
      return <RelayDeployView />;
    case "shadcn":
      return <GatewayConsoleView />;
    case "fluent2":
      return <LumenSystemView />;
    case "material3":
      return <MorrowNotesView />;
    case "ios":
      return <TempoMusicView />;
    case "carbon":
      return <VelaCloudView />;
    case "antd":
      return <YunshuAdminView />;
    case "data-dense":
      return <SentriqMonitorView />;
    case "ai-native":
      return (
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
            <AgentWorkspaceView
              thread={INITIAL_THREADS[0]}
              replaySignal={0}
              resetSignal={resetSignal}
              onInspectorStateChange={onInspectorStateChange}
            />
          </div>
          {showDesktopInspector && (
            <div className={isThumb ? "flex h-full w-[320px] shrink-0 p-3 pl-0" : "hidden h-full w-[320px] shrink-0 p-3 pl-0 lg:flex"}>
              <div className="w-paper flex h-full w-full flex-col overflow-hidden rounded-[10px]">
                <WorkspaceInspector state={inspectorState} onResetApproval={onResetApproval} />
              </div>
            </div>
          )}
        </div>
      );
    case "vscode":
      return <CinderIdeView />;
    case "jetbrains":
      return <SableIdeView />;
    case "adwaita":
      return <GinkgoFilesView />;
    case "media-player":
      return <OvertonePlayerView />;
    case "obsidian":
      return <TesseraNotesView />;
    case "mantine":
      return <RivetWorkspaceView />;
    case "radix-themes":
      return <TrellisSettingsView />;
    case "shoelace":
      return <HalyardMasterDetailView />;
    case "cmdk":
      return <KeywayLauncherView />;
    case "chakra":
      return <TallymarkRecordsView />;
    case "heroui":
      return <LanyardEventView />;
    case "swiss":
      return <SwissGridView />;
    case "bento":
      return <BentoShowcaseView />;
    case "aurora":
      return <AuroraLandingView />;
    case "glass":
      return <PrismControlView />;
    case "liquid-glass":
      return <SpatialPlayerView />;
    case "neubrutalism":
      return <LoudmouthStoreView />;
    case "editorial":
      return <EditorialReaderView />;
    case "neumorphism":
      return <HaloSmartHomeView />;
    case "claymorphism":
      return <PippinLearningView />;
    case "cyberpunk":
      return <NoctisTelemetryView />;
    case "y2k":
      return <NovaFestivalView />;
    case "eink":
      return <QuietFolioReaderView />;
    case "organic":
      return <LoamBotanicalView />;
    case "terminal":
      return <BinnacleTerminalView />;
    case "flat2":
      return <LatticeWhiteboardView />;
    case "skeuo":
      return <AureliaEqualizerView />;
    case "spatial":
      return <AuroraSpatialView />;
    case "pixel":
      return <PixelQuestView />;
    default:
      return <CloudPortalView />;
  }
}
