/**
 * People you parted from. How it goes depends on how it ended the first time: `back_` scenes come to you to talk, `war_` scenes come to kill you, alone or with others, and `hid_` scenes wait somewhere in the world for whoever looks hard enough.
 * Which of the three applies is decided in src/game/lands.ts.
 */
export const RETURNS = `
// ---------------------------------------------------------------- Brannoc
== back_brannoc
He’s sitting on a wall, mending somebody else’s gate. He sees you, and he gets up, and he knocks the gate over.
[if flag.brannoc=freed] brannoc: You let me go, back then. You opened the barn and you looked the other way. I got about as far as the river. I’ve been trying to work out what I was running to.
[if flag.brannoc=settled] brannoc: You held that door with me. I’ve thought about it a lot. I’ve held a good many doors, and that’s the only time that anybody’s been on the same side of it.
[if flag.brannoc=beaten] brannoc: I came at you with a hammer, and you beat me, and you let me walk home. I’ve been trying to be angry about it. I haven’t got the knack.
[if flag.brannoc=spared] brannoc: I know what I said, and I know what I did. I’d say most of it again. But you let me live, and I’ve never known what to do with that.
brannoc: I heard about the Vale road. I thought, *well, they’ll be needing somebody to carry things.*
* “I was wrong about some of it, Brannoc. I’d like you to come back.” :: truth 4 ; mercy 3 ; flag brannoc again ; recruit brannoc ; bond brannoc 24 -> back_b1
* “Come back. But you don’t get to lecture me.” :: order 3 ; ambition 2 -> back_b2
* “You’ve got a life here. Go and finish the gate.” :: mercy 4 ; flag brannoc home -> back_b3
== back_b1
brannoc: You didn’t have to say the first part. I’m glad you did, though. Hang on. I’ll just finish this gate.
@finish backbrannoc
-> end
== back_b2
? mercy>=15 -> back_b4
brannoc: Then I can’t. I’m sorry. I tried it with the last lot. I didn’t say anything for four doors.
He goes back to the gate. If you ever wanted to find him again, you’d have to look for a door that needs somebody in front of it.
@flag brannoc gone
@finish backbrannoc
-> end
== back_b4
brannoc: I’ll try. I’ll most likely do it by accident.
@flag brannoc again
@recruit brannoc
@finish backbrannoc
-> end
== back_b3
brannoc: I think I have, you know. It’s got a goat in it. Thank you. Come by for your supper, if you’re ever passing.
@gilt 10 Something finished
@finish backbrannoc
-> end
== war_brannoc
@war brannoc fen.2
He’s in the middle of the road, with a hammer in his hands. He’s been crying at some point today, and he’s stopped.
[if flag.brannoc=sold|flag.brannoc=held] brannoc: They put me back on the doors. That’s what you sent me back to. There was a fifth one. I didn’t run, that time. I thought you ought to know that. I stood there, and I listened to the whole thing.
[if flag.brannoc=rival] brannoc: I put a blanket over you, and I walked away, and I told myself that you’d stop. Then I heard about the rest of it. I should have finished it when I had the chance. That one’s on *me*.
brannoc: I’m not angry. I want you to know that. I’m only here because nobody else is big enough.
* “Then do it.” :: ambition 2 -> war_b_fight
* “There was a man called Tolley. What would he want you to do?” :: truth 5 ; mercy 2 -> war_b_tolley
== war_b_tolley
? flag.branTolley -> war_b_stop
brannoc: You don’t get to say his name. I never even *told* you his name.
-> war_b_fight
== war_b_stop
He stands there for so long that a bird lands on the hammer.
brannoc: He’d want me to put it down. He always wanted everybody to put it down. All right. I’ll… I’ll go and sit over there. Don’t talk to me for a bit.
@calloff
@flag brannoc again
@recruit brannoc
@finish warbrannoc
-> end
== war_b_fight
@next warbrannoc 1
-> end
== war_brannoc_beaten
He’s sitting in the road. The hammer’s in two pieces, and he’s trying to fit them back together.
brannoc: I was *sure*. I was so sure that I’d be able to.
* “I’m sorry about the fifth door. I’m sorry for all of it.” :: truth 5 ; mercy 5 ; flag brannoc again ; recruit brannoc ; bond brannoc 20 -> war_b1
* “Go home, Brannoc.” :: mercy 3 ; flag brannoc home -> war_b2
* Kill him. :: mercy -10 ; voice dray 6 ; bondall -14 ; flag brannoc dead -> war_b3
== war_b1
brannoc: Say it again tomorrow. And the day after. I’ll let you know when it’s gone in.
@finish warbrannoc
-> end
== war_b2
brannoc: I haven’t got one. But I’ve got a trade. There’s always somebody who wants a door hung.
@finish warbrannoc
-> end
== war_b3
He sees it coming, and he looks relieved. That’s the part you’ll keep.
@finish warbrannoc
-> end
== hid_brannoc
There’s a rest house on the Keep road with a new front door. It’s the best door for a hundred miles. The man who’s leaning on it has got sawdust in his beard, and when he sees you he forgets to stand up straight.
brannoc: Oh. I didn’t think that anybody’d… how did you find me? I’ve been *hiding*.
* “I asked who’d been fixing all the doors.” :: truth 2 ; mercy 2 -> hid_b1
* “I came to say I’m sorry.” :: truth 5 ; mercy 4 -> hid_b1
* “I was only passing. It’s a good door.” :: mercy 1 -> hid_b2
== hid_b1
brannoc: I never left because I hated you. I left because I’d started *keeping count*. I didn’t like the person who was doing the counting.
* “Would you come back?” :: mercy 3 ; flag brannoc again ; recruit brannoc ; bond brannoc 22 -> hid_b3
* “I’m glad that you’re all right.” :: mercy 3 -> hid_b2
== hid_b2
brannoc: It *is* a good door. You can come in, you know. That’s what this one’s for.
-> end
== hid_b3
brannoc: Give me a minute. I’ve got to show the lad how to do the hinges.
-> end

// ---------------------------------------------------------------- Sera
== back_sera
There’s an apple core on the wall, and then another one, and then there’s Sera at the end of the row of them. She doesn’t get down.
[if flag.sera=asked] sera: You asked about my brother. You said that you would, and I thought, *yes, right*. And then a man in Ironhold told me that somebody’d been asking. I had to go and sit in a cupboard.
[if flag.sera=even] sera: We were even. That’s what you said. I’ve been going about being *even* for a year, and it turns out that I don’t like it. It’s got no people in it.
[if flag.sera=settled] sera: You let me rob you. You stood there and *let* me. I’ve still got the purse. I’ve never been able to spend it.
[if flag.sera=beaten] sera: You broke my sign, and my bow, and you let me go. I’ve had a think about it. I’ve decided to be the bigger person. I’m standing on a wall to help.
[if flag.sera=spared] sera: I shot at you. You gave me to a hundred. I got to four, and I went and cried behind a barn, and if you tell anybody that then I’ll do it again.
* “Come back. We’ll call it a third.” :: mercy 3 ; ambition -1 ; flag share third ; flag sera again ; recruit sera ; bond sera 24 -> back_s1
* “I’ve missed you. I’ve still got my purse, and I hate it.” :: truth 5 ; mercy 3 ; flag sera again ; recruit sera ; bond sera 30 -> back_s2
* “I’ve got enough trouble.” :: order 3 -> back_s3
== back_s1
sera: A *third*? I’d have come back for lunch! No. No, you’ve said it now. A third.
@finish backsera
-> end
== back_s2
sera: That’s… you can’t just *say* things like that to people. I had a whole speech. Shut up. Which way are we going?
@finish backsera
-> end
== back_s3
sera: Yes, all right. I’d have said the same.
She’s off the wall and gone before you’ve worked out if she meant it. She’s left you an apple. It’s got a bite out of it.
@flag sera gone
@finish backsera
-> end
== war_sera
@war sera fen.25
[if army.sera] @wave foehelp bandit,bandit_archer,bandit,bandit_archer,bandit 0 0 fen.08
An arrow goes into the ground between your feet. It’s got a bit of paper tied round it. The paper says *Turn round.*
[if flag.sera=jailed] sera: Eleven weeks! They had me in that lock-up for *eleven weeks*, and there was a man next door who sang. I got out through the drain. And then I went round to see everybody who’s ever been put in there, and d’you know what we all had in common? It was *you*.
[if flag.sera=held] sera: You handed me to Halloran. You had me beaten, and I’d stopped, and you walked me through the gate by my collar. I made some friends in there. They’re all behind you.
[if flag.sera=chased] sera: You chased me off. I was hungry, and I’d given you back your purse, and you chased me down the street like a *dog*. I’ve been thinking about it. I’ve got quite good at thinking about it.
[if flag.sera=rival] sera: I left you with your boots on the wrong feet. I thought that that’d be the end of it. And then I kept hearing what you did next.
* “Get it over with, then.” :: ambition 2 -> war_s_fight
* “How much?” (5000 gold) :: ambition -2 ; gold -5000 -> war_s_pay
* “You’re right. I did that, and it was a rotten thing to do.” :: truth 6 ; mercy 3 -> war_s_sorry
== war_s_pay
sera: …You think that this is about *money?*
She catches the purse all the same. She weighs it. She looks round at the others.
[if army.sera] sera: Well, boys, it was a bit about money. Go on. Share it out. I’ll be along.
sera: I still hate you. I’m just going to do it from somewhere nicer.
@calloff
@flag sera gone
@finish warsera
-> end
== war_s_sorry
? mercy>=20|truth>=25 -> war_s_stop
sera: You’re only saying that because I’ve got a bow.
-> war_s_fight
== war_s_stop
She’s had an answer ready for everything except that. You can see her looking for it.
sera: Oh, for… you can’t *apologise!* I’ve brought all these *people!*
@calloff
@flag sera again
@recruit sera
@finish warsera
-> end
== war_s_fight
@next warsera 1
-> end
== war_sera_beaten
She’s on her back in the road with her arms out, looking at the sky.
sera: That’s twice that somebody’s told me I was good, and then I lost. I’m going to stop asking people.
* “You *were* good. Come and be good on my side.” :: mercy 5 ; ambition 1 ; flag sera again ; recruit sera ; bond sera 20 -> war_s1
* “Go. I won’t come after you.” :: mercy 4 ; flag sera home -> war_s2
* Kill her. :: mercy -10 ; voice dray 6 ; bondall -14 ; flag sera dead -> war_s3
== war_s1
sera: I’ll want a new bow. I’ll want a *nice* one. And I’m not saying sorry about the arrow.
@finish warsera
-> end
== war_s2
sera: You’d better not. I’ve got a brother to find. I’ve wasted a whole spring on you.
@finish warsera
-> end
== war_s3
She’s still working out what to say when there’s no more time to say it.
@finish warsera
-> end
== hid_sera
Somebody’s built a very small house in the fork of a very big tree. There’s washing out. All of it’s been stolen, and you recognise one of the shirts.
sera: If you’re here for the shirt, it was like that when I found it.
* “I’m here for you.” :: mercy 4 ; truth 2 -> hid_s1
* “I just wanted to know that you were all right.” :: mercy 4 -> hid_s2
* “It was a good shirt.” :: truth 1 -> hid_s2
== hid_s1
sera: Nobody ever comes *looking* for me. That’s the whole… they come after me. It’s different. It’s got more dogs in it.
* “So come back.” :: mercy 3 ; flag sera again ; recruit sera ; bond sera 22 -> hid_s3
* “I’ll be about, if you ever want to.” :: mercy 3 -> hid_s2
== hid_s2
sera: I’m fine. I’ve got a door. I’ve never had a door before. I keep opening it.
-> end
== hid_s3
sera: I’m bringing the shirt.
-> end

// ---------------------------------------------------------------- Isolde
== back_isolde
Isolde’s waiting for you with a notebook under her arm. She’s got mud up to her knees, and she’s cut her hair herself, with what looks like a spoon.
[if flag.isolde=stayed] isolde: They’re all well. All nineteen. One of them’s learned to play the flute, so I’ve had to leave town. I said that I’d stay for as long as they needed me. They told me this week that they don’t.
[if flag.isolde=settled] isolde: We said all forty-two of them, you and I. Out loud. I’ve slept every night since. I wanted you to have that written down somewhere, so I’ve written it down.
[if flag.isolde=beaten] isolde: I set fire to forty-two candles, and I tried to kill you in the dark. I’ve gone through my notes, and I believe that I was *upset*.
[if flag.isolde=spared] isolde: I told you that I’d stop you if you went too far. I tried, and it didn’t work. You could have killed me, and you told me to finish my list. I’ve finished it.
isolde: The dark would like to know if there’s any room. It’s asked me to say that it was the one who asked.
* “There’s always been room. Come on.” :: mercy 4 ; flag isolde again ; recruit isolde ; bond isolde 26 -> back_i1
* “Tell it yes. And tell it I’m not perfect.” :: truth 5 ; flag isolde again ; recruit isolde ; bond isolde 26 -> back_i2
* “I don’t think so, Isolde.” :: truth 2 ; order 1 -> back_i3
== back_i1
isolde: Good. I’d already packed. I didn’t want to seem as though I’d assumed.
@finish backisolde
-> end
== back_i2
isolde: It says that it had noticed. It’s got a *list*.
@finish backisolde
-> end
== back_i3
isolde: No. That’s perfectly clear. Thank you for not being kind about it.
The shadows on the wall all look at you for a moment longer than she does.
@flag isolde gone
@finish backisolde
-> end
== war_isolde
@war isolde fen.3
[if army.isolde] @wave foehelp thrall,thrall,hollow_archer,thrall,hollow_knight 0 0 fen.08
All the lamps go out, and then the stars do. She’s standing where the dark’s thickest, and it’s holding her up.
[if flag.isolde=refused] isolde: You told me that I should have burned with the rest of them. I went and asked them what they thought. All forty-two. They’re very *forgiving* people. They said that they’d come along anyway.
[if flag.isolde=silenced] isolde: You burned my book. There were forty-two names in it, and nobody else had them. So I had to go and ask each one of them again, in person. They were so pleased that somebody’d remembered. They’ve come to thank you.
[if flag.isolde=rival] isolde: I left you alive in a circle on the ground, because I thought that you might read what was written round it. You didn’t even *look*, did you?
* “Let’s have it, then.” :: ambition 2 -> war_i_fight
* “Say their names. I’ll listen. All of them.” :: truth 5 ; mercy 5 -> war_i_names
== war_i_names
? truth>=20|flag.isoList -> war_i_stop
isolde: You’d be asleep by the ninth.
-> war_i_fight
== war_i_stop
She says them. It takes a long time, and it’s very cold. After each one, a shape in the dark takes off its hat, and nods, and isn’t there. When she gets to the end it’s only her, and it’s starting to get light.
isolde: I didn’t think that you’d stay *standing*.
@calloff
@flag isolde again
@recruit isolde
@finish warisolde
-> end
== war_i_fight
@next warisolde 1
-> end
== war_isolde_beaten
The dark lets go of her a finger at a time. She sits down on nothing much.
isolde: They’ve gone. They say that they’re not angry. I wish that they’d told me that *before*.
* “I am sorry, Isolde. I should have asked their names the first time.” :: truth 6 ; mercy 4 ; flag isolde again ; recruit isolde ; bond isolde 20 -> war_i1
* “Go and rest. You’ve done enough for them.” :: mercy 4 ; flag isolde home -> war_i2
* Kill her. :: mercy -10 ; voice dray 6 ; bondall -14 ; flag isolde dead -> war_i3
== war_i1
isolde: Yes. You should have. I’ll put down that you said so. I’ll put the date.
@finish warisolde
-> end
== war_i2
isolde: I don’t know how to do that. I suppose that there must be a book.
@finish warisolde
-> end
== war_i3
She’s started to say a name. It takes you a moment to realise that it’s yours. She’s adding you to the list.
@finish warisolde
-> end
== hid_isolde
There’s a ring of stones out in the Fen, and behind it, where nobody goes, there’s a very neat little garden. All the flowers in it are black. Isolde’s talking to one.
isolde: It’s for the ones who haven’t got a grave. I’ve got it down to eleven. You’re standing on Mr Pettifer.
* Get off Mr Pettifer. “I’ve been looking for you.” :: mercy 4 -> hid_i1
* “Do they answer you?” :: truth 4 -> hid_i1
* “I’ll leave you to it.” :: mercy 1 -> hid_i2
== hid_i1
isolde: You’re the first person who’s come here on purpose. The others were all lost. It’s made me rather good at giving directions.
* “Come back with me.” :: mercy 3 ; flag isolde again ; recruit isolde ; bond isolde 22 -> hid_i3
* “It’s a good garden.” :: mercy 3 -> hid_i2
== hid_i2
isolde: You may come back on Thursdays. I’m civil on Thursdays.
-> end
== hid_i3
isolde: They say that I ought to. They say I’ve been *hovering*. Do mind the gate. It bites.
-> end

// ---------------------------------------------------------------- Corvane
== back_corvane
Corvane’s standing at the side of the road at exactly the point where you’d have stopped to look at the map. She’s got no uniform on. She’s ironed whatever it is instead.
[if flag.corvane=settled] corvane: You apologised to me, in a field, with a sword in your hand. I’ve looked it up. There’s no procedure for that. I’ve had to write one.
[if flag.corvane=beaten] corvane: I took some leave, and I tried to have you killed during it. It’s been pointed out to me that I don’t know how to take leave.
[if flag.corvane=spared] corvane: You relieved me of duty. I went for that walk. I walked for nine weeks. I found a hundred and twelve villages, and I knocked on one door in each.
corvane: They told me what they thought of me. I’ve got it all in here. I should like to be of some *use*, now. I thought that you might know how that’s done.
* “I’m still working that out. Come and work it out with me.” :: truth 5 ; mercy 3 ; flag corvane again ; recruit corvane ; bond corvane 26 -> back_c1
* “Report for duty, Captain.” :: order 5 ; ambition 2 ; flag corvane again ; recruit corvane ; bond corvane 20 -> back_c2
* “You’ve got a hundred and eleven more doors.” :: order 2 ; mercy -1 -> back_c3
== back_c1
corvane: I’d hoped for something a little more structured. No. No, that’s perfectly all right. I’ve brought a pencil.
@finish backcorvane
-> end
== back_c2
She stands up straighter. It ought not to be possible.
corvane: Yes. Thank you. I’ll allow it for a *month*, and then I’m going to insist that you ask me nicely.
@finish backcorvane
-> end
== back_c3
corvane: Two hundred and twenty-four. I should go back and see if they’ve changed their minds. That’s a very fair point.
@flag corvane gone
@finish backcorvane
-> end
== war_corvane
@war corvane fen.35
[if army.corvane] @wave foehelp concord,lancer,concord,concord_archer,concord 0 0 fen.1
There’s a trumpet, and then there’s a drum. She’s come with a flag of truce, and a folding table, and a pen. She waits until you’ve read the document. It’s forty pages long.
[if flag.corvane=fooled] corvane: You sent me down into an empty keep. I took forty soldiers in there, and I made them search it for *four days*. I had to write the report. Clause one is the report.
[if flag.corvane=shamed] corvane: You sent me home without my sword. I walked into Ironhold, past every window on that street, holding a scabbard. Clause one is the street.
[if flag.corvane=messenger] corvane: You made me your errand boy. I delivered your message. I said it to his face, word for word. He looked at me as though I were a *chair*. Clause one is the chair.
[if flag.corvane=broken] corvane: You took my spear. My mother carried that spear. I don’t have a clause for it. I’ve just left the space.
[if flag.corvane=rival] corvane: I found you unfit to travel, and I left you by the road with a note. I ought to have stayed and seen to it. It’s the only job that I’ve ever left half done.
corvane: If you’ll just sign at the bottom, then we can begin.
* Sign it. :: order 3 -> war_c_fight
* “Clause nineteen’s wrong.” :: truth 5 ; order 2 -> war_c_nine
* Tear it up. :: order -5 ; ambition 3 -> war_c_fight
== war_c_nine
? truth>=20|order>=20|flag.corList -> war_c_stop
corvane: It isn’t. I had it checked.
-> war_c_fight
== war_c_stop
She takes it back, and she reads it. She reads it again. All along the line the drums run down and stop.
corvane: It says that I did my duty throughout. That isn’t so, is it? I haven’t done it for years. I’ve been doing *his*.
She tears it in half, very neatly, along the fold.
@calloff
@flag corvane again
@recruit corvane
@finish warcorvane
-> end
== war_c_fight
@next warcorvane 1
-> end
== war_corvane_beaten
She’s lying on her side of the table. The ink’s gone over. She’s holding out one hand to stop it from reaching page one.
corvane: You may have the table. It folds.
* “You came with a flag and a table. You could have come at night. I noticed that.” :: truth 5 ; mercy 4 ; flag corvane again ; recruit corvane ; bond corvane 20 -> war_c1
* “Go home, Corvane. It’s signed.” :: order 3 ; mercy 3 ; flag corvane home -> war_c2
* Kill her. :: mercy -10 ; order -2 ; voice dray 6 ; bondall -14 ; flag corvane dead -> war_c3
== war_c1
corvane: One has standards. It’s nearly all that I’ve got left. I’m told that they’re portable.
@finish warcorvane
-> end
== war_c2
corvane: In triplicate? Then I suppose that it’s over. How odd. I’d set aside the whole afternoon.
@finish warcorvane
-> end
== war_c3
“Note the time,” she says. There isn’t anybody left to note it.
@finish warcorvane
-> end
== hid_corvane
There’s a schoolroom at the far edge of the Iron Vale, with eleven children in it, sitting in extremely straight rows. The teacher’s got her back to you. She doesn’t turn round.
corvane: You’re late. Take a seat at the back. We’re doing *villages*.
* Take a seat at the back. :: order 2 ; mercy 3 -> hid_c1
* “You look happy.” :: truth 4 -> hid_c1
* Close the door again, quietly. :: mercy 2 -> end
== hid_c1
She teaches them all hundred and twelve, with rivers. Then she lets them out to play, and she sits down on a very small chair.
corvane: I thought that somebody ought to know them who wasn’t going to *do* anything to them.
* “I could use you.” :: ambition 2 ; mercy 1 ; flag corvane again ; recruit corvane ; bond corvane 22 -> hid_c2
* “You’re doing more good here than you would with me.” :: truth 5 ; mercy 4 -> hid_c3
== hid_c2
corvane: They’ve got an exam on Friday. I’ll come on Saturday. No. I’ll come *now*, before I can think of a reason. The eldest girl can take the register.
-> end
== hid_c3
She looks out at them. One of them’s eating a flower.
corvane: Yes. I rather think that I am. Would you like a gold star? I’ve got a great many.
@gilt 15 A gold star
-> end

// ---------------------------------------------------------------- Eskil
== back_eskil
Eskil’s sitting by the side of the road with a bucket. He’s got his face in it. He holds up one finger, to say that he won’t be long.
[if flag.eskil=stayed] eskil: Nine minutes! That’s on dry land, too. I did what you said. I went home to my mother. She cried, and she hit me with a fish, and she rented my room to a man called Bo. I haven’t really got anything on until the autumn.
[if flag.eskil=spared] eskil: I counted to a thousand after you let me go. I got to nine hundred and something, and I thought, *I could just ask them how they are.* So. How are you?
* “Come with me. I’ve got plenty of people who forget to breathe.” :: mercy 4 ; flag eskil again ; recruit eskil ; bond eskil 24 -> back_e1
* “Is the bucket for something?” :: truth 2 -> back_e2
* “Go home, Eskil.” :: order 2 -> back_e3
== back_e2
eskil: It’s for *practice*. It’s for joy. Do you want a go?
* You have a go. :: mercy 3 ; ambition -2 ; flag eskil again ; recruit eskil ; bond eskil 30 -> back_e4
* “Come with me. Bring the bucket.” :: mercy 3 ; flag eskil again ; recruit eskil ; bond eskil 24 -> back_e1
== back_e4
It’s dark, and it’s cold, and it’s very quiet. You last for forty seconds. When you come up he’s so pleased that he can’t speak.
@finish backeskil
-> end
== back_e1
eskil: Really? I’ll tell Bo that he can keep the shelf.
@finish backeskil
-> end
== back_e3
eskil: I’ve *been*. It’s got Bo in it. No, no, that’s all right. I’ll go and see how the ice is getting on.
@flag eskil gone
@finish backeskil
-> end
== war_eskil
@war eskil fen.4
[if army.eskil] @wave foehelp drowned,drowned,frost_wight,drowned,drowned 0 0 fen.1
The puddles in the road have all got a face in them, and it’s the same face. Then he stands up out of the biggest one. He’s blue. He’s got the end of a rope tied round his waist, and it’s been cut.
[if flag.eskil=cut] eskil: Forty-one weeks. I counted. I’m very good at it. I lay on the bottom, and I looked up at the hole, and I thought, *they’ll have had a reason.* And I went all through the reasons. I ran out of them in March.
[if flag.eskil=cut] eskil: These are some people that I met down there. Somebody cut their ropes, too.
[if flag.eskil=rival] eskil: I let you go up for air, last time. I thought that you’d take a breath, and look about you, and be sorry. You just took the breath.
He’s still smiling. That’s what’s wrong with it. He’s smiling because he can’t remember how to do the other one.
* “Hold your breath.” :: mercy -4 ; ambition 2 -> war_e_fight
* “I’ve got no reason. I was frightened of you, and I cut it.” :: truth 7 -> war_e_true
== war_e_true
? truth>=15|mercy>=15 -> war_e_stop
eskil: That’s the one that I had down for March.
-> war_e_fight
== war_e_stop
eskil: *Frightened?* Of me? I’ve got a fish on my flag!
He starts to laugh. It’s a horrible noise to begin with, because there’s so much water in it. He goes on until the water’s all come out, and then he’s only a man, sitting in a puddle, and he’s shivering.
@calloff
@flag eskil again
@recruit eskil
@finish wareskil
-> end
== war_e_fight
@next wareskil 1
-> end
== war_eskil_beaten
He’s lying in an inch of water, and it’s only an inch of water now. He’s stopped smiling. It looks as though it’s a relief.
eskil: I lost count. Just now, when you hit me. I had it all the way from the beginning, and I’ve gone and lost count.
* “Then start again from one. I’ll do it with you.” :: mercy 7 ; truth 2 ; flag eskil again ; recruit eskil ; bond eskil 20 -> war_e1
* “Go home to your mother, Eskil.” :: mercy 4 ; flag eskil home -> war_e2
* Kill him. :: mercy -10 ; voice dray 6 ; bondall -14 ; flag eskil dead -> war_e3
== war_e1
You get to forty before he joins in.
@finish wareskil
-> end
== war_e2
eskil: She’ll have the soup on. She’s never once believed that I was dead. She’s a very *irritating* woman.
@finish wareskil
-> end
== war_e3
He takes one last breath. He holds it, out of habit. You wait there for nine minutes, and then for eleven, and then you stop counting.
@finish wareskil
-> end
== hid_eskil
There’s a hole in the ice on the far side of the Glass Shore, and there’s a chair next to it. On the chair there’s a note. It says *Back in nine minutes*, and it’s been crossed out, and it says it again underneath.
You wait. He comes up at eight and a half.
eskil: Oh, it’s *you!* Have you been here long? I’ve been reading to them. We’re doing a mystery. The man with the hat thinks that it was the vicar.
* “I came to see how you were.” :: mercy 4 -> hid_e1
* “Who do *you* think it was?” :: truth 2 ; mercy 2 -> hid_e1
== hid_e1
eskil: I’m well! I’m really very well. I get a bit lonely between chapters.
* “Then come back with us for a while.” :: mercy 3 ; flag eskil again ; recruit eskil ; bond eskil 24 -> hid_e2
* “I’ll bring you another book.” :: mercy 4 ; truth 1 -> hid_e3
== hid_e2
eskil: I’ll leave them on a cliffhanger. They’ll be *furious*. They won’t be able to say a thing.
-> end
== hid_e3
eskil: Would you? Get a long one.
-> end
`;
