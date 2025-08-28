import { Siderbar } from "./_components";
import { Navbar } from "./_components/navbar";
import { OrgSidebar } from "./_components/org-siderbar";
interface DashboardLayoutInterface {
  children: React.ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutInterface) => {
  return (
    <main className="h-full">
      <Siderbar />
      <div className="pl-[60px] h-full ">
        <div className="flex gap-x-3 h-full">
          <OrgSidebar />
          <div className="h-full flex-1">
            <Navbar />
            {children}
          </div>
        </div>
      </div>
    </main>
  );
};

export default DashboardLayout;
