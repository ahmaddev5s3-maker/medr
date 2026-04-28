import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { healthAPI, testAPI } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

const ConnectionTest = () => {
  const [healthStatus, setHealthStatus] = useState<string>("Not checked");
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const testHealth = async () => {
    setIsLoading(true);
    try {
      const health = await healthAPI.check();
      setHealthStatus(`OK: ${health.message}`);
      toast({
        title: "Connection Test",
        description: "Backend connection successful!",
      });
    } catch (error: any) {
      setHealthStatus(`Error: ${error.message}`);
      toast({
        title: "Connection Test Failed",
        description: "Could not connect to backend",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const testUsers = async () => {
    setIsLoading(true);
    try {
      const usersData = await testAPI.getUsers();
      setUsers(usersData);
      toast({
        title: "Users Test",
        description: `Found ${usersData.length} users`,
      });
    } catch (error: any) {
      toast({
        title: "Users Test Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const testPatients = async () => {
    setIsLoading(true);
    try {
      const patientsData = await testAPI.getPatients();
      toast({
        title: "Patients Test",
        description: `Found ${patientsData.length} patients`,
      });
    } catch (error: any) {
      toast({
        title: "Patients Test Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Backend Connection Test</CardTitle>
        <CardDescription>
          Test the connection between frontend and backend
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <h4 className="font-medium">Health Status:</h4>
          <p className="text-sm text-muted-foreground">{healthStatus}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button onClick={testHealth} disabled={isLoading}>
            {isLoading ? "Testing..." : "Test Health"}
          </Button>
          <Button onClick={testUsers} disabled={isLoading} variant="outline">
            {isLoading ? "Testing..." : "Test Users API"}
          </Button>
          <Button onClick={testPatients} disabled={isLoading} variant="outline">
            {isLoading ? "Testing..." : "Test Patients API"}
          </Button>
        </div>

        {users.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium">Users in Database:</h4>
            <div className="space-y-1">
              {users.map((user) => (
                <div key={user.userId} className="text-sm p-2 bg-muted rounded">
                  <strong>{user.fullName}</strong> - {user.email} ({user.role})
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ConnectionTest;
