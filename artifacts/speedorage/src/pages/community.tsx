import { Layout } from "@/components/layout/Layout";
import { useListCommunityMessages, useCreateCommunityMessage } from "@workspace/api-client-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Users, MessageSquarePlus, MapPin, CheckCircle2, Badge } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const formSchema = z.object({
  name: z.string().min(2, "Name is required"),
  country: z.string().optional(),
  type: z.string().min(1, "Please select a message type"),
  text: z.string().min(5, "Message is too short").max(500, "Message is too long"),
});

export default function Community() {
  const { data: messages, isLoading } = useListCommunityMessages();
  const createMessage = useCreateCommunityMessage();
  const { toast } = useToast();
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      country: "",
      type: "message",
      text: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    createMessage.mutate({ data: values }, {
      onSuccess: () => {
        setIsSubmitted(true);
        form.reset();
        toast({
          title: "Message Sent!",
          description: "Your message has been added to the board.",
        });
        setTimeout(() => setIsSubmitted(false), 5000);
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

  const approvedMessages = messages?.filter(m => m.approved) || [];

  return (
    <Layout>
      <div className="container max-w-6xl mx-auto py-12 px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 flex items-center justify-center gap-4">
            <Users className="w-10 h-10 text-primary" /> The Movement
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            This journey isn't solo. It's built with the community.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-1">
            <Card className="bg-card border-border sticky top-24">
              <CardHeader className="border-b border-border/50 pb-4">
                <CardTitle className="flex items-center gap-2">
                  <MessageSquarePlus className="w-5 h-5 text-primary" />
                  Leave a Mark
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                {isSubmitted ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center py-8 text-center"
                  >
                    <CheckCircle2 className="w-16 h-16 text-primary mb-4" />
                    <h3 className="text-xl font-bold mb-2">Message Sent</h3>
                    <p className="text-muted-foreground text-sm">Thanks for being part of the journey!</p>
                  </motion.div>
                ) : (
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Name / Alias</FormLabel>
                            <FormControl>
                              <Input placeholder="How should we call you?" className="bg-background" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="type"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Type</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="bg-background">
                                    <SelectValue placeholder="Select type" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="message">Support</SelectItem>
                                  <SelectItem value="question">Question</SelectItem>
                                  <SelectItem value="idea">Idea</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="country"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Country (Optional)</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g. Ghana" className="bg-background" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="text"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Message</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Write your message here..." 
                                className="resize-none bg-background min-h-[120px]" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <Button type="submit" className="w-full font-bold" disabled={createMessage.isPending}>
                        {createMessage.isPending ? "Sending..." : "Post Message"}
                      </Button>
                    </form>
                  </Form>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              Community Board
            </h2>
            
            {isLoading ? (
              <div className="text-center p-12 text-primary animate-pulse">Loading board...</div>
            ) : approvedMessages.length === 0 ? (
              <div className="text-center p-12 bg-card rounded-2xl border border-border border-dashed">
                <p className="text-muted-foreground">The board is empty. Be the first to leave a message!</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {approvedMessages.map((msg, i) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Card className="bg-card border-border hover:border-primary/50 transition-colors h-full">
                      <CardContent className="p-5 flex flex-col h-full">
                        <div className="flex justify-between items-start mb-3">
                          <div className="font-bold text-foreground flex items-center gap-2">
                            {msg.name}
                            {msg.type === 'question' && <Badge variant="outline" className="text-[10px] h-5 px-1 py-0 border-blue-500 text-blue-500">Q</Badge>}
                            {msg.type === 'idea' && <Badge variant="outline" className="text-[10px] h-5 px-1 py-0 border-yellow-500 text-yellow-500">Idea</Badge>}
                          </div>
                          {msg.country && (
                            <div className="text-xs text-muted-foreground flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> {msg.country}
                            </div>
                          )}
                        </div>
                        <p className="text-muted-foreground text-sm flex-1 whitespace-pre-wrap">
                          "{msg.text}"
                        </p>
                        <div className="text-[10px] text-muted-foreground/50 mt-4 text-right">
                          {new Date(msg.createdAt).toLocaleDateString()}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
