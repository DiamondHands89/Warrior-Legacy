/** Side quests about the people you chose not to travel with. None of it is needed for the main story. */
export const FOES = `
== foe_sera_start
osric: I’ve lost three wagons on the fen road this month. Nobody’s been hurt, and she only ever takes a third of the load. She leaves a receipt.
osric: The drivers call her the Magpie. She’s got a bow, a green cloak, and a lot to say for herself.
[if flag.sera=greedy] ithe: You called somebody greedy once for asking for exactly that much.
[if flag.sera=chased] dray: That’ll be your ten-second head start. She’s made good use of it.
[if flag.sera=even] maelis: You did tell her that you were even. I don’t believe she agreed.
* “I think I know her. I’ll go and talk to her.” :: truth 2 ; start foesera -> foe_sera_go
* “What’s it worth to you if she stops?” :: ambition 2 ; start foesera -> foe_sera_pay
== foe_sera_pay
osric: It’s worth two thirds of a wagon, by my reckoning. I’ll see that you’re paid properly.
-> foe_sera_go
== foe_sera_go
osric: She works the stretch west of town, before you get to the Copse. You won’t see her. You’ll just notice that you’ve stopped.
-> end

== foe_sera_meet
? flag.foeSeraMet -> foe_sera_again
@flag foeSeraMet
There’s a rope across the road at knee height, with a small sign on it. The sign says “Toll”.
sera: Stand still, please. This is a robbery, and I’ve got it down to about four minutes.
sera: Oh. It’s you.
[if flag.sera=greedy] sera: You said that I was greedy, so I went away and thought about it. I decided to find out what it would be like.
[if flag.sera=chased] sera: You gave me ten seconds. I’d like you to know that I only needed three.
[if flag.sera=even&flag.teoKnown] sera: My brother was dead, and you told me that we were even. I’ve been trying to work out the sum ever since.
[if flag.sera=even&!flag.teoKnown] sera: You told me that we were even. I’ve been trying to work out the sum ever since, and it keeps coming out in my favour.
[if flag.sera=greedy&flag.seraBrother] sera: I went to see about my brother by myself, like I said I would. I had to do that by myself as well.
-> foe_sera_ask
== foe_sera_again
sera: You came back? I left you your boots and everything. Most people take the hint.
-> foe_sera_ask
== foe_sera_ask
Two men with scarves over their faces stand up out of the ditch. One of them waves at you, and the other one tells him to stop it.
* “Then rob me. Take your third, and leave the wagons alone.” :: mercy 4 ; ambition -3 ; rob 0.33 -> foe_sera_paid
* “It stops today, Sera.” :: order 3 -> foe_sera_fight
* “You’re a thief, and I’ve run out of patience with thieves.” :: mercy -3 ; order 2 -> foe_sera_fight
== foe_sera_paid
She counts it twice. Then she gives you a receipt.
sera: You’re really just going to stand there and let me? That’s no fun at all. I had a whole getaway planned.
sera: All right, a deal’s a deal. No more wagons. I was getting tired of salt anyway.
@flag sera settled
@finish foesera
-> end
== foe_sera_fight
sera: I was hoping you’d say that. I’ve been practising on a drawing of you. It isn’t a very good drawing, but I hit it a lot.
@next foesera 1
@foe sera 20
@wave foehelp bandit,bandit_archer 0 0 14
-> end

== foe_sera_beaten
Her helpers have remembered that they’re needed somewhere else. Sera is sitting on her own toll sign, holding her side and glaring at you.
sera: You could have been this good on *my* side, you know. I did ask.
* “I’m asking now. Come with me.” :: mercy 3 ; truth 2 ; flag sera won ; recruit sera ; bond sera 15 -> foe_sera_join
* “Go on. Find another road, and leave this one alone.” :: mercy 5 ; order -2 ; flag sera beaten -> foe_sera_free
* Hand her over to Halloran. :: order 6 ; mercy -2 ; flag sera held -> foe_sera_held
* Kill her. :: mercy -10 ; order -1 ; voice dray 6 ; flag sera dead -> foe_sera_dead
== foe_sera_join
sera: You want me to come along *now*? After all that? You’ve got a very strange way of making friends.
sera: No share, I suppose. No, don’t tell me. I’ll just be over here, being the bigger person.
@finish foesera
-> end
== foe_sera_free
sera: That’s it? No speech? I’d got myself all ready to be sorry about something.
She takes the sign with her. A week later Osric gets a crate of salt back, with a third of it missing.
@finish foesera
-> end
== foe_sera_held
sera: That’s fine. I like Halloran. She’s got a very interesting set of keys.
She walks the whole way back to town in front of you, telling you what you’re doing wrong with the rope.
@finish foesera
-> end
== foe_sera_dead
She looks surprised, and then she looks cross about being surprised. The toll sign has fallen over in the road.
[if flag.mantle] oressa: She left a receipt every time. She wanted somebody to come and find her.
@finish foesera
-> end

== foe_brannoc_start
dobbin: There’s a man in the barn by the mill road, and he won’t come out. He’s got two of the carters in there with him. They were bitten by the cold out on the Keep road, and they’ve started to turn.
dobbin: I asked him to open up so that we could deal with it before nightfall. He said no. He was extremely polite about it, and he’s got a hammer.
[if flag.brannoc=sold] ithe: The Concord paid you two hundred crowns for a man with a hammer. It seems that they did not keep him.
[if flag.brannoc=freed] sill: You told him to go, and he went. Then he came back to mind a door. Some people just can’t be helped.
* “I’ll speak to him.” :: truth 1 ; start foebrannoc -> foe_brannoc_go
* “I’ll get that door open.” :: order 2 ; start foebrannoc -> foe_brannoc_go
== foe_brannoc_go
dobbin: Do be careful. It’s a very good door. He made it himself.
-> end

== foe_brannoc_meet
? flag.foeBranMet -> foe_brannoc_again
@flag foeBranMet
Brannoc is standing in front of the barn with his back against the door. Somebody behind it is coughing, and somebody else is telling them that it’s all right.
[if flag.brannoc=sold] brannoc: Hello again. I went quietly, like I said I would. Then they told me I’d be nailing doors for them again, so I stopped being quiet.
[if flag.brannoc=freed] brannoc: Hello again. You let me go, and I’ve not forgotten it. I’d take it very kindly if you’d do it a second time.
brannoc: There are two lads in here. They still know their own names. I’ve told them that nobody’s coming in until they don’t.
-> foe_brannoc_ask
== foe_brannoc_again
brannoc: I’m sorry about before. I did try to put you down somewhere soft. They’re still in here, and I’m still not moving.
-> foe_brannoc_ask
== foe_brannoc_ask
[if flag.mantle] kharuun: One man and one door, against a whole village. He’s wrong, and I wish I’d had a hundred of him.
* “Then I’ll hold the door with you.” :: mercy 6 ; order -3 -> foe_brannoc_hold
* “They’ll turn, Brannoc, and there are children in this village. Move.” :: order 5 ; mercy -1 -> foe_brannoc_fight
* “I’m not here to argue with a deserter.” :: mercy -4 ; ambition 2 -> foe_brannoc_fight
== foe_brannoc_hold
You sit down against the door beside him. It takes until morning. He tells the two of them about a dog he used to have, and he keeps going for a long time after they’ve stopped answering.
At dawn he opens the door himself. He asks you to wait outside, and he isn’t gone for long.
brannoc: They went easy. They weren’t on their own, and nobody nailed anything shut. Thank you for that.
@flag brannoc settled
@finish foebrannoc
-> end
== foe_brannoc_fight
brannoc: I thought you might say that. I nailed four doors once because somebody told me it was sensible. This one’s staying the way it is.
@next foebrannoc 1
@foe brannoc 22
-> end

== foe_brannoc_beaten
He’s down on one knee, and he’s still in front of the door. You think he may have planned it that way.
brannoc: You’ve won. I know that. I’m only asking you to let me be the one who goes in.
* “Go in. Then come with me. I could use somebody who won’t move.” :: mercy 5 ; truth 2 ; flag brannoc won ; recruit brannoc ; bond brannoc 15 -> foe_brannoc_join
* “Go in and sit with them. Then you’re free to leave.” :: mercy 6 ; flag brannoc beaten -> foe_brannoc_free
* Send him back to the Concord. :: order 6 ; mercy -6 ; gold 200 ; flag brannoc held -> foe_brannoc_held
* Kill him, and open the door. :: mercy -10 ; order 1 ; voice dray 6 ; flag brannoc dead -> foe_brannoc_dead
== foe_brannoc_join
He’s in there for most of the night. When he comes out, he closes the door behind him very carefully, and he doesn’t say anything for the first mile.
brannoc: I’d have stopped you if I could. I want you to know that before I come along.
you: That’s why I asked.
@finish foebrannoc
-> end
== foe_brannoc_free
He’s in there for most of the night. In the morning there are two graves by the mill road, dug very straight, and he’s gone.
He’s left the door on its hinges, and he’s left it open.
@finish foebrannoc
-> end
== foe_brannoc_held
brannoc: Aye. I thought it might be that. I’ll not make it hard for you.
He looks back at the barn the whole way down the road. You can hear Dobbin asking somebody to hold the lamp.
@finish foebrannoc
-> end
== foe_brannoc_dead
It takes three people to move him out of the doorway. Inside, the two carters are holding hands, and they still know their own names.
[if flag.mantle] oressa: He held it, though. I want you to remember that he held it.
@finish foebrannoc
-> end

== foe_isolde_start
pim: Has anybody pushed a piece of paper under your door? I’ve had one every night this week. There’s a name on each of them, and nothing else.
pim: I knew the first few. They were all in the ward. I sold the doctor half of what he gave them, so I expect that’s why I’m getting them.
ithe: There were forty-two. She is going through them in order.
* “I know who’s sending them.” :: truth 3 ; start foeisolde -> foe_isolde_go
* “I’ll make it stop.” :: order 2 ; start foeisolde -> foe_isolde_go
== foe_isolde_go
pim: Somebody’s been seen at the ward, or where the ward was. It’s always cold there now, even at midday. Would you tell her that I’m sorry? I’d go myself, but I’m not brave.
-> end

== foe_isolde_meet
? flag.foeIsoMet -> foe_isolde_again
@flag foeIsoMet
There are forty-two candles standing in the ash, and none of the flames are moving. Isolde is lighting the last one. The shadows are all leaning in to watch.
isolde: I wondered how many it would take before you came. I’ve been leaving yours until last.
isolde: You told me that I should have been asleep with the rest of them. I’ve thought about that a great deal. I don’t sleep, you see, so there’s been plenty of time.
-> foe_isolde_ask
== foe_isolde_again
isolde: You got up again. Good. It wouldn’t have been fair if you’d been the only one of us who got to rest.
-> foe_isolde_ask
== foe_isolde_ask
isolde: You lit one fire, and then you walked away from it. I’d like to know if you can do it while somebody’s looking at you.
* “Tell me their names. I’ll stay for all of them.” :: truth 6 ; mercy 3 -> foe_isolde_names
* “It was a kindness, and I’d do it again.” :: truth 2 ; mercy -2 -> foe_isolde_fight
* “I should have finished it that night.” :: mercy -6 -> foe_isolde_fight
== foe_isolde_names
She says them one at a time, and after each one she waits, until you understand that you’re supposed to say it back.
It takes until dark. You get two of them wrong, and she makes you start those again.
isolde: That’s all of them. I was going to kill you when we got to the end. I find that I’d rather go home, wherever that is.
She blows out the candles, one by one. The last one goes out by itself.
@flag isolde settled
@finish foeisolde
-> end
== foe_isolde_fight
isolde: Thank you. I was afraid that you’d say something nice.
All the candles go out at once.
@next foeisolde 1
@foe isolde 24
-> end

== foe_isolde_beaten
The shadows have gone back to being ordinary. Isolde is sitting in the ash with her book in her lap, trying to find her page.
isolde: Well, that’s that. I’d got as far as writing down the date.
* “Come with me. If I ever do that again, stop me.” :: truth 5 ; mercy 3 ; flag isolde won ; recruit isolde ; bond isolde 15 -> foe_isolde_join
* “Finish your book. Nobody will bother you here.” :: mercy 5 ; flag isolde beaten -> foe_isolde_free
* Take the book from her, and burn it. :: truth -8 ; order 2 ; flag isolde silenced -> foe_isolde_burn
* Kill her. :: mercy -10 ; order -1 ; voice dray 6 ; flag isolde dead -> foe_isolde_dead
== foe_isolde_join
isolde: I’ve just tried to kill you, and you’d like me to stay close by, in case I need to do it again.
isolde: That’s either very wise or very stupid. I’ll come along and find out which. I’m going to need more candles.
@finish foeisolde
-> end
== foe_isolde_free
isolde: You’re letting me write down whatever I like? You do know what it’s going to say about you?
She’s still writing when you leave. Pim doesn’t get any more pieces of paper, but somebody buys forty-two candles from the shop every month.
@finish foeisolde
-> end
== foe_isolde_burn
It’s a small fire this time. She watches it all the way through, and she doesn’t say anything until it’s out.
isolde: I know them by heart. I only wrote them down for you.
[if flag.mantle] ithe: I know them too, now. I was listening. You will not find it so easy to burn me.
@finish foeisolde
-> end
== foe_isolde_dead
There are forty-three candles now. You don’t know who lit the last one.
[if flag.mantle] ithe: Isolde Marrow. Somebody ought to say it.
@finish foeisolde
-> end

== foe_corvane_start
halloran: I’ve got a letter here for you. It’s from Captain Hest, and it’s a formal challenge. She’s sent me a copy for my records, and another copy in case I lost the first one.
[if flag.corvane=messenger] halloran: It says that she delivered your message, word for word, and that she’d now like to deliver a reply of her own.
[if flag.corvane=fooled] halloran: It says that she spent nine days looking for something that wasn’t there, and that she’d like to discuss it.
[if flag.corvane=shamed] halloran: It says that you have a sword and a cloak that belong to her. She’s underlined “cloak”.
halloran: You don’t have to go. It isn’t an order, and the Concord hasn’t put its seal on it. I think this one’s just from her.
* “Where does she want to meet?” :: order 2 ; start foecorvane -> foe_corvane_go
* “I’ve beaten better.” :: ambition 3 ; start foecorvane -> foe_corvane_go
== foe_corvane_go
halloran: On the Keep road, just east of here. She’s included a map. She’s marked where you should stand.
-> end

== foe_corvane_meet
? flag.foeCorMet -> foe_corvane_again
@flag foeCorMet
Corvane is waiting beside the road at exactly the place she marked. The grass has been trodden flat in a neat square, and she’s cleared away the stones.
[if flag.corvane=messenger] corvane: I gave him your message in your exact words. On the way back it occurred to me that nobody had asked for mine.
[if flag.corvane=fooled] corvane: I took forty people down into that hole because you told me to. We searched every room twice. I believed you, and I don’t do that very often.
[if flag.corvane=shamed] corvane: I walked home in my shirt, in front of forty people I had trained. It took six days. Not one of them laughed, and I’ve never forgiven them for being so kind about it.
corvane: I’m not here for the Concord. I’ve taken leave. I had four years of it saved up.
-> foe_corvane_ask
== foe_corvane_again
corvane: You’re back, and you’re on time. I’ve had the grass seen to.
-> foe_corvane_ask
== foe_corvane_ask
* “You’re right. I wronged you, and I’m sorry.” :: truth 6 ; ambition -4 -> foe_corvane_sorry
* “Then let’s do this properly.” :: order 3 ; ambition 1 -> foe_corvane_fight
* “You’ve come a long way to lose, Captain.” :: ambition 4 ; mercy -1 -> foe_corvane_fight
== foe_corvane_sorry
She waits, in case there’s a second half to it. There isn’t.
corvane: I’d prepared for eleven different answers, and that wasn’t one of them. I don’t have a drill for it.
corvane: I accept. I’m going to use the rest of my leave. I’m told that people go and look at lakes.
@flag corvane settled
@finish foecorvane
-> end
== foe_corvane_fight
corvane: Thank you. You’ve no idea how rarely anybody says yes to a thing and then simply does it. On three, then.
@next foecorvane 1
@foe corvane 56
-> end

== foe_corvane_beaten
She’s on one knee in the middle of her very neat square. She looks down at her left side, and sighs.
corvane: I left it open again. I had it written on my glove, and I still left it open.
* “Come with me. I’ll watch your left.” :: mercy 3 ; order 3 ; flag corvane won ; recruit corvane ; bond corvane 15 -> foe_corvane_join
* Salute her, and let her go. :: order 4 ; mercy 3 ; flag corvane beaten -> foe_corvane_free
* “Give me your spear. You’re finished as a soldier.” :: ambition 5 ; mercy -4 ; flag corvane broken -> foe_corvane_broken
* Kill her. :: mercy -10 ; order -2 ; voice dray 6 ; flag corvane dead -> foe_corvane_dead
== foe_corvane_join
corvane: You’re offering me a post, after this? I should warn you that my references are poor. Most of them are from the person I’m about to desert.
corvane: I have nineteen days of leave left. I’ll start today, and we can discuss the rest when it runs out.
@finish foecorvane
-> end
== foe_corvane_free
She gets up in order to return the salute. It takes her two tries, and you both pretend that it didn’t.
corvane: That was properly done. I’ll sleep tonight, I think. I haven’t in a while.
@finish foecorvane
-> end
== foe_corvane_broken
She holds it out to you, level, in both hands. That’s how you’re supposed to do it.
corvane: I’ll need a receipt. No? Then I’ll have to remember it.
@gold 400
@finish foecorvane
-> end
== foe_corvane_dead
She has brought a letter with her, in case of this. It’s addressed to Harl, and it says that nobody is to come after you.
[if flag.mantle] kharuun: That was a good officer. You’ll wish you had her, one day.
@finish foecorvane
-> end
`;
