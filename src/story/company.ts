/** What happens when a companion stops trusting you: a warning, then a choice, and sometimes a fight. */
export const COMPANY = `
== doubt_brannoc
Brannoc has been walking a few steps further back than usual all day. Now he catches up with you.
brannoc: Can I say something? I’ve been trying to work out how to put it, and there isn’t a nice way.
[if flag.ward=burned] brannoc: I helped to shut people up in a burning building once. I didn’t think I’d ever have to stand and watch somebody else do it.
[if flag.ward=kept] brannoc: You held that lamp for the doctor all night. I’ve met a lot of people who only held the lamp.
[if flag.levy=gave] brannoc: You handed that lad over to the Concord as if he was a sack of flour. He thanked you for it. I can’t get that out of my head.
[if flag.corvane=dead] brannoc: The captain had put her spear down. I saw her do it, and so did you.
brannoc: I came along because I thought you’d be different from the last lot I worked for. Lately I’ve had to keep reminding myself of that.
* “You’re right, and I’m sorry.” :: truth 3 ; bond brannoc 10 -> doubt_b1
* “What would you have done?” :: mercy 1 ; bond brannoc 7 -> doubt_b2
* “I need your hammer, Brannoc. I don’t need your opinion.” :: mercy -2 ; order 1 ; bond brannoc -8 -> doubt_b3
== doubt_b1
brannoc: All right. I believe you. I’d like to go on believing you, if you could see your way to helping me with that.
-> end
== doubt_b2
brannoc: I’d have got it wrong as well, I expect. But I’d have felt sick about it, and I’d like to know that you do.
-> end
== doubt_b3
brannoc: That’s what the last lot said, too. It was nearly word for word.
-> end

== doubt_sera
Sera has been in a very good mood all morning. It takes you a while to notice that none of it has been aimed at you.
sera: So, I’ve been working out how long it would take me to get from here to somewhere else. It’s just a hobby. I thought you might like to know that I’ve started doing it again.
[if flag.ward=kept] sera: You let that doctor carry on. You knew about Teo, or you could have asked, and you let him carry on.
[if flag.sera=jailed] sera: I did say that I’d got over the whole prison thing. I was lying. I thought that you’d notice.
[if flag.levy=gave] sera: Pell told me about the levy, you know. He tried to make it sound funny.
sera: You’ve got this way of deciding things for people. I don’t do very well with being decided for.
* “I should have asked you. I’m asking now.” :: truth 2 ; order -2 ; bond sera 11 -> doubt_s1
* “Then keep counting, as long as you’re still here when you finish.” :: ambition -2 ; bond sera 8 -> doubt_s2
* “Somebody has to make the decisions.” :: order 4 ; bond sera -8 -> doubt_s3
== doubt_s1
sera: Well, now I feel silly, because I’d prepared a whole speech. Fine. Ask me again next time. Ask me first.
-> end
== doubt_s2
sera: That’s a horribly good answer. I’m going to need a day or two to be annoyed about it.
-> end
== doubt_s3
sera: I know. I just keep hoping that it’ll turn out to be somebody else.
-> end

== doubt_isolde
Isolde closes her notebook when you come near. She’s never done that before.
isolde: I’ve reached the point where I’d rather tell you something than write it down, so I suppose I must still like you a little.
[if flag.ward=burned] isolde: There were forty-two names on that list when you lit the fire. I read them out every night. I’ve started to hope that you’ll come over and ask me why.
[if flag.ward=kept] isolde: Two people stopped breathing that night, at about five in the morning. You were still holding the lamp up. You didn’t even look down.
isolde: You’ve begun to say things that aren’t true, in a very kind voice. The doctor used to do that. It’s how I always knew when to be frightened.
* “Then tell me what you’ve seen. All of it.” :: truth 5 ; bond isolde 11 -> doubt_i1
* “You’re right to be frightened. So am I.” :: truth 4 ; bond isolde 10 -> doubt_i2
* “You’re imagining things.” :: truth -5 ; bond isolde -9 -> doubt_i3
== doubt_i1
She does. It isn’t a short list, and she doesn’t soften any of it, and at the end of it she hands you a cup of tea.
-> end
== doubt_i2
isolde: Good. I don’t mind being frightened, as long as I’m not the only one who’s doing it.
-> end
== doubt_i3
isolde: That’s what he used to say to me, too. He’d write it down afterwards. “Patient is imagining things.”
-> end

== doubt_corvane
Corvane asks for a moment of your time. She has clearly been rehearsing.
corvane: I have a concern about the way we’re being led. I’d normally put it in writing to my commanding officer, but that’s you, so I thought I would save us both the ink.
[if flag.grain=held] corvane: There were nine winters of wheat behind that door, and you told the clerk that it was empty. I checked. I always check.
[if flag.corvane=sworn] corvane: I swore to you because you promised me orders that were worth signing. I’ve kept a list of the ones that I would have sent back.
corvane: I followed a man for nine years because he explained himself so well. I’m not prepared to do it a second time.
* “Then tell me which orders you’d have sent back.” :: truth 3 ; order 2 ; bond corvane 11 -> doubt_c1
* “I’ll do better. You can hold me to it.” :: order 3 ; bond corvane 9 -> doubt_c2
* “You’re not my captain, and I don’t answer to you.” :: order -4 ; ambition 2 ; bond corvane -9 -> doubt_c3
== doubt_c1
corvane: There are eleven of them, and I’ve put them in order of urgency. Thank you. He never once asked me that.
-> end
== doubt_c2
corvane: I will hold you to it, you know. It’s the thing I’m best at.
-> end
== doubt_c3
corvane: No. You’re quite right, you don’t. That is precisely what concerns me.
-> end

== break_brannoc
? flag.ward=burned|flag.ward=kept|flag.corvane=dead|flag.levy=gave|flag.gentleDead|mercy<-30 -> turn_brannoc
-> leave_brannoc
== turn_brannoc
Brannoc is standing in the middle of the road with his hammer in both hands. He looks as if he’s been standing there for some time.
brannoc: That’s far enough. I’d like you to stop there, please.
brannoc: At Tolley I waited until the fourth door before I put a stop to it. I told myself I’d never wait that long again, and here I am. I’ve been counting, and you’re well past four.
* [if flag.branTolley&!flag.kept_brannoc] “Nobody’s nailing any doors here. If I ever ask you to, then hit me.” :: truth 3 ; mercy 2 ; flag kept_brannoc ; bond brannoc 26 -> turn_b1
* “Get out of my way, Brannoc.” :: order -1 ; mercy -2 -> turn_b2
* “I don’t want to fight you.” :: mercy 3 -> turn_b3
* “You’re free to go. I won’t stop you.” :: order -3 ; ambition -2 -> turn_b4
== turn_b1
He thinks about it for a very long time. Then he lowers the hammer until the head of it is resting on the ground.
brannoc: I will, you know. I won’t warn you first, either. I just wanted us both to be clear about that.
-> end
== turn_b2
brannoc: No. I’ve got out of people’s way before. It turns out that’s the worst thing I ever did.
@turn brannoc
-> end
== turn_b3
brannoc: I don’t want to fight you either. I’m very fond of you, that’s what makes it so hard. Put your guard up, please. I’d hate to do this while you weren’t looking.
@turn brannoc
-> end
== turn_b4
brannoc: And you’d just carry on without me, down the same road. No. I’m sorry. I left once before, and it didn’t save anybody.
@turn brannoc
-> end

== break_sera
? flag.ward=kept|flag.sera=jailed|flag.levy=gave|flag.brannoc=sold|order>30 -> turn_sera
-> leave_sera
== turn_sera
There’s an arrow in the ground between your feet. You didn’t hear it land.
sera: That one was a warning. I’m only mentioning it because people keep telling me that I should be more honest.
sera: These gentlemen are going to help me take your purse. The Concord’s paying four thousand for that mark, and it doesn’t come off, so they asked about the arm. I said no. I’d like you to remember that I said no. I’ve never robbed anybody I used to like before. It’s horrible. I don’t recommend it.
* [if flag.seraWhy&!flag.kept_sera] “You said you rob people to find out who they are. So who am I?” :: truth 3 ; order -2 ; flag kept_sera ; bond sera 26 -> turn_s1
* “You’ll have to be quicker than that.” :: ambition 1 -> turn_s2
* “Take the purse. You don’t have to do this.” :: mercy 4 ; ambition -2 -> turn_s3
== turn_s1
She keeps the string drawn while she looks at you. You can see her arm start to shake.
sera: Somebody who’d ask me that with an arrow pointing at them. Oh, this is so annoying. Lads, I’m sorry, it’s off. Yes, you can keep the deposit.
-> end
== turn_s2
sera: That’s funny. That’s exactly what I said to the guards, just after you called them.
@turn sera
@wave turnhelp bandit,bandit_archer 0 0 1
-> end
== turn_s3
sera: Don’t be nice to me now! You could have been nice to me weeks ago, when it would have been some use!
@turn sera
@wave turnhelp bandit 0 0 1
-> end

== break_isolde
? flag.ward=burned|flag.ward=kept|flag.isolde=grudge|mercy<-30|truth<-30 -> turn_isolde
-> leave_isolde
== turn_isolde
It has gone very cold. Isolde is standing a little way off, and the shadows are all pointing towards her, whichever way the light is coming from.
isolde: I promised the people on my list that if you ever turned into what the doctor was, I’d be the one who did something about it. I’ve looked for a reason not to. I’ve looked quite hard.
[if flag.isolde=grudge] isolde: I did tell you, at the ward. I said that I’d come out there to kill you. You told me to come along until I’d decided, and now I have.
* [if flag.isoList&!flag.kept_isolde] “Then put my name on your list, and write down what I did. I won’t argue with a word of it.” :: truth 6 ; flag kept_isolde ; bond isolde 26 -> turn_i1
* “You could try.” :: ambition 2 ; mercy -1 -> turn_i2
* “I haven’t gone Hollow, Isolde. I’m still in here.” :: truth 1 -> turn_i3
== turn_i1
The shadows wait, like a room full of people holding their breath. Isolde opens her book, and writes for a long time.
isolde: There. It’s all in there now. The odd thing is that it looks smaller, written down. Don’t make me add to it.
-> end
== turn_i2
isolde: Thank you. It’s much easier when people are like that.
@turn isolde
-> end
== turn_i3
isolde: I know that you are. That’s what makes it worse. The Hollow can’t help it.
@turn isolde
-> end

== break_corvane
? flag.corvane=sworn|flag.grain=held|flag.hagEnd=threat|order<-25|mercy<-30 -> turn_corvane
-> leave_corvane
== turn_corvane
Corvane has put her old captain’s coat back on. There are two soldiers with her, and she’s holding a sheet of paper.
corvane: I have a warrant for your arrest. I wrote it myself, last night. It took me nine drafts, because I kept trying to find a way for it not to be true.
corvane: I followed one man all the way to the end because I didn’t want to be the one who said stop. So I’m saying it to you now. Stop. Please put down your weapon.
* [if flag.corList&!flag.kept_corvane] “Read me the charges, then. All of them. I’ll stand here until you’re finished.” :: order 4 ; truth 3 ; flag kept_corvane ; bond corvane 26 -> turn_c1
* “You’ll have to take it from me.” :: ambition 3 -> turn_c2
* “You’re making a mistake, Captain.” :: truth -1 -> turn_c3
== turn_c1
She reads them all. You stand there. Somewhere around the seventh, her voice stops being quite so steady.
corvane: He would have interrupted me by the second one. You may consider the sentence suspended. I do mean suspended, and not cancelled.
-> end
== turn_c2
corvane: Yes, I thought that I might. I’ve brought two witnesses, so that nobody can say it wasn’t done properly.
@turn corvane
@wave turnhelp concord,concord 0 0 1
-> end
== turn_c3
corvane: Very possibly. I’ve made a hundred and twelve of them already, and every single time, I was following orders. This one is at least my own.
@turn corvane
@wave turnhelp concord,concord 0 0 1
-> end

== beaten_brannoc
He goes down on one knee. Then he lays the hammer on the ground beside him, very gently, as if he were putting it to bed.
brannoc: That’s me done, then. If you’re going to finish it, I’d ask you to do it yourself. Don’t make one of the others do it.
* Help him up. “Go and make your doors, Brannoc.” :: mercy 7 ; bondall 4 ; flag brannoc spared -> beat_b1
* “You stood in front of the door this time. I need somebody who’ll do that. Come back.” :: mercy 4 ; truth 4 ; flag brannoc returned ; recruit brannoc ; bond brannoc 32 -> beat_b2
* Kill him. :: mercy -10 ; order -1 ; voice dray 6 ; bondall -14 ; flag brannoc dead -> beat_b3
== beat_b1
brannoc: You’d let me walk off, after that? I could have broken your neck. Well. If I ever do make one, I’ll send it to you.
He leaves the hammer where it is. You notice that he walks more easily without it.
-> end
== beat_b2
brannoc: You want me to come back because I tried to stop you?
you: That’s exactly why I want you back.
brannoc: Aye. All right. I think that might be the most sensible order I’ve ever been given.
-> end
== beat_b3
He nods, and he closes his eyes, and he says a name that you don’t recognise. It might have been the woman at the fourth door.
[if v.oressa>=1] oressa: I have nothing to say to you. None of us do. Just listen to how quiet it is.
-> end

== beaten_sera
She’s sitting in the road with her bow in two pieces, and she’s trying very hard to look as though she sat down on purpose.
sera: Fine. You win. In my defence, it was a really good plan until you turned up.
* “Go on. I’ll count to a hundred.” :: mercy 6 ; order -3 ; bondall 4 ; flag sera spared -> beat_s1
* “You missed on purpose. That first arrow, and most of the others.” :: truth 5 ; mercy 3 ; flag sera returned ; recruit sera ; bond sera 32 -> beat_s2
* Kill her. :: mercy -10 ; order -1 ; voice dray 6 ; bondall -14 ; flag sera dead -> beat_s3
== beat_s1
sera: You really are the worst person to be angry at. You know that, don’t you?
She’s gone by the time you get to four. When you check, your purse is still there, and there’s an extra coin in it.
@gold 1
-> end
== beat_s2
sera: I did not! I’m a professional! I just happened to be having a bad day with my eyes, and my arms, and there was something in the air.
sera: I’m not going to say sorry. I might do something nice for you in about a week, and we’ll both pretend that it isn’t connected.
-> end
== beat_s3
sera: Oh. I didn’t actually think that you
There isn’t any more of it. The quiet goes on for much longer than she would have liked.
[if v.maelis>=1] maelis: She was in the middle of a sentence. You might at least have let her finish.
-> end

== beaten_isolde
The shadows go back to where they belong, one at a time. Isolde is on her knees, and she looks very small, and very annoyed.
isolde: Well, that didn’t work. I’d like it noted that I did say please to it. It simply likes you more than I expected.
* “Go home, Isolde. Finish your list.” :: mercy 6 ; truth 2 ; bondall 4 ; flag isolde spared -> beat_i1
* “You said you’d stop me if I went too far. I still need somebody to do that.” :: truth 6 ; mercy 3 ; flag isolde returned ; recruit isolde ; bond isolde 32 -> beat_i2
* Kill her. :: mercy -10 ; order -1 ; voice dray 6 ; bondall -14 ; flag isolde dead -> beat_i3
== beat_i1
isolde: I haven’t got one. A home, I mean. But I’ve got a list, and there are forty-three families on it, so I suppose I won’t be short of places to have dinner.
-> end
== beat_i2
isolde: You want me to stay close to you, and keep looking for a reason to kill you?
you: Somebody has to.
isolde: That’s the most honest invitation I’ve ever had. Yes, all right. Help me up. My knees have gone numb.
-> end
== beat_i3
isolde: It’s all right. I’ve done this before. It’s only the first part that’s
The dark stays there for a while, after she’s gone. It doesn’t seem to know who it’s supposed to follow.
[if v.ithe>=1] ithe: I have picked up her book. Somebody must finish it, and you are not to touch it.
-> end

== beaten_corvane
She’s lost the spear. She gets one knee under her, finds that that’s as far as she’s going to get, and straightens her collar instead.
corvane: Resisting arrest. That will be the twelfth charge. I’m afraid I’ve no paper left.
* “You’re relieved of duty, Captain. Go for that walk.” :: mercy 6 ; order 2 ; bondall 4 ; flag corvane spared -> beat_c1
* “You said stop, out loud, and to my face. Come back and keep doing it.” :: order 5 ; truth 4 ; flag corvane returned ; recruit corvane ; bond corvane 32 -> beat_c2
* Kill her. :: mercy -10 ; order -2 ; voice dray 6 ; bondall -14 ; flag corvane dead -> beat_c3
== beat_c1
corvane: I don’t believe I’ve ever been relieved before. I always thought that I would mind.
She salutes you. It isn’t the Concord salute. You think she may have made it up on the spot.
-> end
== beat_c2
corvane: You’re offering me a post where my duty is to tell you when you’re wrong?
corvane: I’d have given Thorne ten years of my life for that. I did give him nine. Very well. You were wrong about the camp last night, to begin with.
-> end
== beat_c3
She looks at the two soldiers, and not at you. “Write it down,” she tells them. “Get the time right.”
-> end

== lost_brannoc
When you wake up, there’s a blanket over you, and somebody has mended the broken strap on your pack.
He could have finished it, and he didn’t. There’s one very large set of footprints, and they lead away.
-> lost_end
== lost_sera
When you wake up your boots are on the wrong feet, and your purse is a good deal lighter. She’s left you a note. It says, “I could have, you know.”
@rob 0.2
-> lost_end
== lost_isolde
When you wake up you’re lying in a circle that somebody has drawn very carefully around you. Nothing has been able to cross it. You don’t know whether she was keeping something out, or keeping you in.
-> lost_end
== lost_corvane
When you wake up, there’s a sheet of paper pinned to your collar. It says that the prisoner was found to be unfit to travel, and has been released until further notice.
-> lost_end
== lost_end
Whoever that was to you before, you haven’t seen the last of them.
-> end
`;
