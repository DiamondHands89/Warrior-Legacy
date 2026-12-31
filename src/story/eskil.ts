/** Eskil Undertow, the diver of the Tidebound: talking at camp, and what happens when he stops trusting you. */
export const ESKIL = `
== camp_eskil
? bond.eskil<-20 -> esk_cold
eskil: Hello! I was only counting. I’m up to four thousand. It’s all right, I can do it and talk.
* “What’s it like down there?” -> esk_t1
* [if bond.eskil>=20&!flag.eskWhy] “Why does a person become a diver?” :: flag eskWhy -> esk_t2
* [if bond.eskil>=30&!flag.eskSix] “What really happened, in those six weeks?” :: flag eskSix -> esk_t3
* [if bond.eskil>=40&!romance] “You’re always so cheerful. Is that true, or is it manners?” -> esk_love
* [if flag.love_eskil] Take his hand, and count with him for a while. :: bond eskil 1 -> esk_hand
* “Wait for me at the next waystone.” :: bench eskil -> esk_wait
* “Nothing.” -> end
== esk_cold
He’s stopped counting. You hadn’t noticed that you were used to it.
eskil: I’m all right. I’m just being *quiet*. I don’t think I’m doing it very well.
* “Tell me what I’ve done.” :: truth 5 ; bond eskil 9 -> esk_cold2
* “Take all the time you need.” :: mercy 3 ; bond eskil 4 -> end
== esk_cold2
eskil: You keep leaving people. You don’t mean to. You walk on, and you don’t look back to see if they’ve come up. I always look. It’s the whole of the job.
-> end
== esk_t1
[if flag.veilAsk=promise] eskil: I went down at the weekend and told them that you’d promised. They’ve heard a good many promises. There’s a man in the third row who’s started to smile, though. It’ll take him about a year.
[if flag.act2=bell] eskil: I don’t go down any more. They’ve all come up. Some of them live in my street. I keep going to the shore in the mornings, and then I remember, and I go and have breakfast with them.
[if flag.act2=ice] eskil: The one who lifted her finger’s called Sigrun. She’s ever so proud. I don’t think that anybody had asked her for anything *specific* before.
eskil: It’s green, and it’s quiet, and everybody’s in. It’s like walking down your own street on a Sunday. You just have to remember that you don’t live there.
-> end
== esk_t2
eskil: I was seven. It was somebody’s birthday, and we’d all gone down to knock. Everybody knocked and then they went home for cake. I thought, *but what if they want to say something back?*
eskil: So I stayed. I stayed until it was dark, with my ear on the ice. I’ve still got the mark. Here, look. Nobody said anything. But somebody ought to have been *listening*, don’t you think?
* “I think you’re the kindest person I’ve ever met.” :: mercy 4 ; bond eskil 10 -> esk_t2b
* “You must have been freezing.” :: truth 2 ; bond eskil 8 -> esk_t2c
== esk_t2b
eskil: Oh, no. My sister’s much nicer. She just hasn’t got the *lungs*.
-> end
== esk_t2c
eskil: I couldn’t feel my face until Tuesday. It was *wonderful*.
-> end
== esk_t3
He goes on smiling for a moment after he’s stopped meaning it.
eskil: I didn’t lose count. I tell people that I lost count. I knew exactly how long I’d been there. I’d found a space, you see. It was in the fourth row, between a woman with a basket and a man with a cough. There was just room for one more. And everybody was so *still*.
eskil: I stood in it. I only wanted to see what it was like. It was the first time that I’ve ever felt as if I didn’t have to come back up and tell anybody anything.
eskil: And then somebody pulled on the rope.
* “I’ll always pull on the rope.” :: mercy 5 ; order 2 ; bond eskil 14 -> esk_t3b
* “Do you still think about it?” :: truth 5 ; bond eskil 12 -> esk_t3c
== esk_t3b
He doesn’t say anything cheerful. It takes him a while to be sure of his voice.
eskil: I know. I counted on it. That’s a joke. It isn’t, though.
-> end
== esk_t3c
eskil: On Sundays, mostly. I’d like it if you’d ask me again, some time. Nobody ever asks, because I’m so jolly. I’d ask *me*, if I were them.
-> end
== esk_love
eskil: It’s about half and half. It started out as manners. Then I got into the habit, and then one day I noticed that I meant it. It was on the ice, that day. You’d put your coat round me.
* “I’d do it again. I’d like to do it quite often.” :: romance eskil ; bond eskil 10 -> esk_love2
* “I’m glad. You’re a good friend, Eskil.” :: truth 2 ; bond eskil 4 -> esk_friend
== esk_love2
eskil: Oh.
eskil: I’ve stopped. I’ve just stopped breathing. Hang on. No, it’s *fine*, I can do this for eleven minutes. You’ll just have to do the talking.
You don’t, as it happens. After a while he remembers, and he breathes out, and he laughs, and it’s the least mannerly noise you’ve ever heard him make.
-> end
== esk_friend
eskil: That’s a good thing to be. I’ve got four hundred and six of them, but they don’t say much.
-> end
== esk_hand
You get to three hundred and twelve. Neither of you’s sure what you’re counting. It doesn’t seem to matter.
-> end
== esk_wait
eskil: By the stone? I’m *good* at waiting by stones. I’ll see if it wants to talk.
-> end

== doubt_eskil
Eskil’s been walking next to you for a mile without saying anything. For Eskil, that’s the same as shouting.
eskil: I’ve got a sort of a question. When you go down on a rope, there’s one rule. The person at the top doesn’t let go. That’s it. There isn’t a second rule.
[if flag.ward=burned] eskil: I went past that black square in Marrowgate. Somebody told me who’d been in there. They’d been knocking, hadn’t they? On the door?
[if flag.levy=gave] eskil: I met your Pell. He told me that he’s all right now. He told me *four times*.
eskil: So I suppose that what I’m asking is, have you still got hold of it? Mine, I mean.
* “I’ve got it. I’ve got slack hands, that’s all. I’ll do better.” :: truth 3 ; bond eskil 11 -> doubt_e1
* “Pull on it whenever you like. I’ll pull back.” :: mercy 2 ; bond eskil 11 -> doubt_e1
* “You’re a grown man, Eskil. Hold your own rope.” :: ambition 2 ; mercy -2 ; bond eskil -9 -> doubt_e2
== doubt_e1
eskil: That’s all I wanted. It’s only that you can’t *see*, from underneath.
-> end
== doubt_e2
eskil: Yes. No, I can do that. It’s just that it doesn’t *go* to anything, then.
-> end
== break_eskil
? flag.ward=burned|flag.levy=gave|mercy<-25 -> turn_eskil
-> leave_eskil
== turn_eskil
You wake up, and there’s water in your boots. There’s water all over the floor, and it’s rising, and Eskil’s standing in it up to his knees, holding his harpoon the wrong way round.
eskil: I’ve been trying to think how to say this so that it’s *nice*. There were people knocking, and you heard them, and you walked off. I’m not good at being angry. I’ve got nothing to go on. I’ve just been copying other people’s faces.
eskil: So I’m going to hold you under until you know what it’s like. And then I’m going to pull you out, and we’ll see. That’s fair. I think that’s fair.
* [if flag.eskSix&!flag.kept_eskil] “I pulled you out. I didn’t know you, and I pulled you out. Pull me out *now*, Eskil.” :: truth 6 ; mercy 4 ; flag kept_eskil ; bond eskil 26 -> turn_e1
* “Try it.” :: ambition 2 ; mercy -1 -> turn_e2
* “It isn’t the same thing.” :: truth -2 -> turn_e3
== turn_e1
The water stops. It thinks about it. It goes out under the door, a bit at a time, as if it was embarrassed.
eskil: You’re heavier than I was. You’re going to have to *help*.
-> end
== turn_e2
eskil: Deep breath, then. I’d never do it without telling you.
@turn eskil
-> end
== turn_e3
eskil: No. They couldn’t shout.
@turn eskil
-> end
== beaten_eskil
The water’s all gone down between the floorboards. He’s sitting where it was, and he looks like something that’s been left behind by a tide.
eskil: I pulled my punches. Did you notice? I thought that I’d be able to not do that.
* “I noticed. Go home, Eskil. Get dry.” :: mercy 6 ; bondall 4 ; flag eskil spared -> beat_e1
* “You told me what it’s like from underneath. I need to keep hearing it.” :: truth 6 ; mercy 4 ; flag eskil returned ; recruit eskil ; bond eskil 32 -> beat_e2
* Kill him. :: mercy -10 ; order -1 ; voice dray 6 ; bondall -14 ; flag eskil dead -> beat_e3
== beat_e1
eskil: I don’t really *get* dry. It’s a sort of a condition.
He goes. He stops at every corner and looks back, to make sure that you’ve come up.
-> end
== beat_e2
eskil: Every day? You’ll get sick of it. I’ll do it as a song.
-> end
== beat_e3
He breathes in. He looks at you over the top of it, quite calmly, as though he’s going somewhere, and he’ll be back to tell you all about it.
[if v.oressa>=1] oressa: You are going to hear him counting. I’m so sorry. You’re going to hear it for the rest of your life.
-> end
== lost_eskil
When you wake up you’re lying on your side, with your head on a rolled-up shirt, and somebody’s got all the water out of you. He’s left a rope next to your hand. It’s tied to a tree.
-> lost_end
== leave_eskil
Eskil’s got a coil of rope over his shoulder. It’s all been dried and folded, and he’s got tears running down his face, and he’s smiling at you.
eskil: I’m going to go down for a bit. I’m not in a huff. It’s only that I’ve stopped looking up, when I’m with you, and I think that’s the start of something.
* “Go on, then. Mind how you go.” :: mercy 3 ; flag eskil gone ; leave eskil -> leave_e1
* “I’ll hold the rope.” :: mercy 5 ; truth 2 ; flag kept_eskil ; bond eskil 24 -> leave_e2
== leave_e1
eskil: I always do. That’s why I’m so *slow*.
-> end
== leave_e2
He looks at your hands for quite some time. Then he puts the end of it in them.
eskil: Both hands. There. You see? That’s *much* better.
-> end
`;
