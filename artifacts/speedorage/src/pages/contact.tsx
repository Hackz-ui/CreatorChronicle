import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useCreateCommunityMessage } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Mail, MapPin, MessageSquare, CheckCircle2 } from "lucide-react";
import { Youtube, Instagram, Twitch, Facebook } from "lucide-react";
import { SiTiktok, SiKick } from "react-icons/si";

const formSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(5, "Subject is required"),
  message: z.string().min(10, "Message is too short").max(1000, "Message is too long"),
});

export default function Contact() {
  const { toast } = useToast();
  const createMessage = useCreateCommunityMessage();
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    // Submit as a community message with type 'collaboration'
    createMessage.mutate({ 
      data: {
        name: values.name,
        type: "collaboration",
        text: `EMAIL: ${values.email}\nSUBJECT: ${values.subject}\n\n${values.message}`,
      }
    }, {
      onSuccess: () => {
        setIsSubmitted(true);
        form.reset();
        toast({
          title: "Message Sent!",
          description: "We'll get back to you as soon as possible.",
        });
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Could not send message. Please try again.",
          variant: "destructive",
        });
      }
    });
  }

  const socialLinks = [
    { name: "YouTube", icon: Youtube, url: "#", color: "text-red-500" },
    { name: "TikTok", icon: SiTiktok, url: "#", color: "text-white" },
    { name: "Instagram", icon: Instagram, url: "#", color: "text-pink-500" },
    { name: "Twitch", icon: Twitch, url: "#", color: "text-purple-500" },
    { name: "Kick", icon: SiKick, url: "#", color: "text-green-500" },
    { name: "Facebook", icon: Facebook, url: "#", color: "text-blue-500" },
  ];

  const faqs = [
    { q: "Are you open to sponsorships?", a: "Yes, serious business inquiries can be sent through the contact form or directly to the business email." },
    { q: "Where are you based?", a: "Currently based in Ghana, but the journey is global." },
    { q: "What's the best way to get a quick response?", a: "For business, email is best. For general questions, join the community board or hit me up on live streams." },
    { q: "Do you do collaborations with other creators?", a: "Always open to creating with others who share the vision. Send a pitch." }
  ];

  return (
    <Layout>
      <div className="container max-w-6xl mx-auto py-12 px-4">
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">Contact & Collab</h1>
          <p className="text-xl text-muted-foreground">Let's build something great together.</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Left Column: Form */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-2xl font-bold">Send a Message</CardTitle>
            </CardHeader>
            <CardContent>
              {isSubmitted ? (
                <div className="flex flex-col items-center justify-center py-12 text-center h-full min-h-[300px]">
                  <CheckCircle2 className="w-16 h-16 text-primary mb-4" />
                  <h3 className="text-2xl font-bold mb-2">Request Received</h3>
                  <p className="text-muted-foreground">Thank you for reaching out. We will review your message.</p>
                  <Button variant="outline" className="mt-8" onClick={() => setIsSubmitted(false)}>
                    Send another message
                  </Button>
                </div>
              ) : (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Name / Company</FormLabel>
                            <FormControl>
                              <Input placeholder="John Doe" className="bg-background" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="john@example.com" className="bg-background" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="subject"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Subject</FormLabel>
                          <FormControl>
                            <Input placeholder="Sponsorship, Collab, Inquiry..." className="bg-background" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="message"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Message</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Tell me what's on your mind..." 
                              className="resize-none bg-background min-h-[150px]" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <Button type="submit" className="w-full font-bold h-12 text-lg" disabled={createMessage.isPending}>
                      {createMessage.isPending ? "Sending..." : "Send Message"}
                    </Button>
                  </form>
                </Form>
              )}
            </CardContent>
          </Card>

          {/* Right Column: Info & FAQ */}
          <div className="space-y-8">
            <Card className="bg-card border-border border-primary/20">
              <CardContent className="p-8 space-y-6">
                <h3 className="text-xl font-bold">Direct Channels</h3>
                <div className="flex items-center gap-4 text-muted-foreground p-4 bg-background rounded-lg border border-border">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Mail className="text-primary w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">Business Email</div>
                    <div>speedorage@gmail.com</div>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-muted-foreground p-4 bg-background rounded-lg border border-border">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <MapPin className="text-primary w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">Location</div>
                    <div>Ghana / Worldwide</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div>
              <h3 className="text-xl font-bold mb-4">Connect on Socials</h3>
              <div className="flex flex-wrap gap-3">
                {socialLinks.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a key={social.name} href={social.url} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" className="gap-2 bg-card hover:border-primary/50 transition-colors">
                        <Icon className={`w-4 h-4 ${social.color}`} /> {social.name}
                      </Button>
                    </a>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold mb-4">Frequently Asked Questions</h3>
              <div className="space-y-4">
                {faqs.map((faq, i) => (
                  <div key={i} className="p-4 bg-card rounded-lg border border-border">
                    <div className="font-bold mb-1 flex gap-2">
                      <MessageSquare className="w-4 h-4 text-primary shrink-0 mt-1" />
                      {faq.q}
                    </div>
                    <div className="text-sm text-muted-foreground pl-6">{faq.a}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
