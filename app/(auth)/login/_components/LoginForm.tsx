"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

import { GithubIcon, Loader, Loader2, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

export function LoginForm() {
  const router = useRouter();
  const [githubPending, startGithubTransition] = useTransition();
  const [emailPending, startEmailTransition] = useTransition();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function signInWithGithub() {
    startGithubTransition(async () => {
      await authClient.signIn.social({
        provider: "github",
        callbackURL: "/",
        fetchOptions: {
          onSuccess: () => {
            toast.success("Signed in with Github, you will be redirected...");
          },
          onError: () => {
            toast.error("Internal server error");
          },
        },
      });
    });
  }

  async function sendOTP() {
    if (!email || !email.includes("@")) {
      toast.error("Please enter a valid email for OTP login");
      return;
    }

    startEmailTransition(async () => {
      await authClient.emailOtp.sendVerificationOtp({
        email: email,
        type: "sign-in",
        fetchOptions: {
          onSuccess: () => {
            toast.success("Validation code sent to your email");
            router.push(`/verify-request?email=${email}`);
          },
          onError: (ctx) => {
            toast.error(ctx.error.message || "Error sending email");
          },
        },
      });
    });
  }

  async function handleContinue() {
    if (!email) {
      toast.error("Please enter your email or username");
      return;
    }

    const isEmail = email.includes("@");

    startEmailTransition(async () => {
      if (password) {
        if (isEmail) {
          await authClient.signIn.email({
            email: email,
            password: password,
            callbackURL: "/",
            fetchOptions: {
              onSuccess: () => {
                toast.success("Logged in successfully!");
                router.push("/");
              },
              onError: (ctx) => {
                toast.error(ctx.error.message || "Invalid credentials");
              },
            },
          });
        } else {
          await authClient.signIn.username({
            username: email,
            password: password,
            callbackURL: "/",
            fetchOptions: {
              onSuccess: () => {
                toast.success("Logged in successfully!");
                router.push("/");
              },
              onError: (ctx) => {
                toast.error(ctx.error.message || "Invalid credentials");
              },
            },
          });
        }
      } else {
        // Otherwise, fallback to Email OTP (only for emails)
        if (!isEmail) {
          toast.error("Please enter a valid email for OTP login");
          return;
        }
        await authClient.emailOtp.sendVerificationOtp({
          email: email,
          type: "sign-in",
          fetchOptions: {
            onSuccess: () => {
              toast.success("Validation code sent to your email");
              router.push(`/verify-request?email=${email}`);
            },
            onError: (ctx) => {
              toast.error(ctx.error.message || "Error sending email");
            },
          },
        });
      }
    });
  }
  return (
    <Card className="border-none shadow-none bg-transparent">
      <CardHeader>
        <CardTitle className="text-xl text-center">Welcome Back!</CardTitle>
        <CardDescription className="text-center">
          Login with your social account or credentials
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <Button
          disabled={githubPending}
          onClick={signInWithGithub}
          className="w-full"
          variant="outline"
        >
          {githubPending ? (
            <>
              <Loader className="size-4 animate-spin" />
              <span>Loading...</span>
            </>
          ) : (
            <>
              <GithubIcon className="size-4" />
              Sign in with Github
            </>
          )}
        </Button>

        <div className="relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border">
          <span className="relative z-10 bg-card px-2 text-muted-foreground">
            Or continue with
          </span>
        </div>

        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Email or Username</Label>
            <Input
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="m@example.com or username"
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <PasswordInput
              id="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 mt-2">
            <Button
              onClick={handleContinue}
              disabled={emailPending}
              className="w-full"
            >
              {emailPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <>
                  <Send className="size-4 mr-2" />
                  <span>Sign In</span>
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={sendOTP}
              disabled={emailPending}
              className="w-full"
            >
              {emailPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <>
                  <Send className="size-4 mr-2 text-muted-foreground" />
                  <span>Send Code</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
