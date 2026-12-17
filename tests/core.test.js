const test=require('node:test'),assert=require('node:assert');
const C=require('../core.js');
const HTML=`<html><head><title>Fallback</title><meta property="og:title" content="Great Article"><meta name="author" content="Jane Doe"><meta property="article:published_time" content="2026-01-02"><meta property="og:image" content="https://x.test/hero.jpg"></head><body><nav><p>Menu link text that is long enough to pass filters easily here</p></nav><article><h1>Great Article</h1><p>${'This is a substantive opening paragraph with plenty of real content for readers. '.repeat(2)}</p><h2>Section Two</h2><p>${'Another detailed paragraph explaining the core idea in depth for everyone. '.repeat(2)}</p><script>alert(1)</script></article><footer><p>Copyright footer text that should never appear in extraction output at all</p></footer></body></html>`;
// extraction
test('extract og title',()=>assert.equal(C.extractArticle(HTML).title,'Great Article'));
test('extract author',()=>assert.equal(C.extractArticle(HTML).author,'Jane Doe'));
test('extract date',()=>assert.equal(C.extractArticle(HTML).date,'2026-01-02'));
test('extract hero',()=>assert.match(C.extractArticle(HTML).hero,/hero\.jpg/));
test('extract paragraphs',()=>assert.ok(C.extractArticle(HTML).paragraphs.length>=2));
test('extract strips nav',()=>assert.ok(!C.extractArticle(HTML).text.includes('Menu link')));
test('extract strips footer',()=>assert.ok(!C.extractArticle(HTML).text.includes('Copyright footer')));
test('extract strips script',()=>assert.ok(!C.extractArticle(HTML).text.includes('alert')));
test('extract heading marker',()=>assert.ok(C.extractArticle(HTML).paragraphs.some(p=>p.startsWith('## Section'))));
test('extract fallback title tag',()=>assert.equal(C.extractArticle('<title>Only Title</title><p>'+'word '.repeat(30)+'</p>').title,'Only Title'));
test('extract empty html',()=>assert.equal(C.extractArticle('').title,'Untitled article'));
test('extract word count positive',()=>assert.ok(C.extractArticle(HTML).wordCount>20));
// normalize/dedupe
test('normalize strips utm',()=>assert.equal(C.normalizeUrl('https://www.Example.com/a/?utm_source=x&id=1#top'),'https://example.com/a?id=1'));
test('normalize trailing slash',()=>assert.ok(!C.normalizeUrl('https://example.com/a/').endsWith('/')));
test('normalize invalid',()=>assert.equal(C.normalizeUrl('Not A URL/'),'not a url'));
test('dedupe detects www variant',()=>assert.ok(C.isDuplicate([{id:'1',url:'https://example.com/a'}],'https://www.example.com/a?utm_medium=m')));
test('dedupe ignores self',()=>assert.ok(!C.isDuplicate([{id:'1',url:'https://example.com/a'}],'https://example.com/a','1')));
test('dedupe empty url false',()=>assert.ok(!C.isDuplicate([{id:'1',url:''}],'')));
// counts
test('wordCount basic',()=>assert.equal(C.wordCount('hello brave new world'),4));
test('wordCount strips html',()=>assert.equal(C.wordCount('<p>hello <b>world</b></p>'),2));
test('readingMinutes min 1',()=>assert.equal(C.readingMinutes('hi'),1));
test('readingMinutes scales',()=>assert.equal(C.readingMinutes('word '.repeat(450)),3));
// CSV
const POCKET='title,url,time_added,tags,status\n"Hello, World",https://a.test/1,1700000000,tech|reading,unread\nSecond,https://a.test/2,1700000100,,archive\n';
test('pocket count',()=>assert.equal(C.parsePocketCsv(POCKET).length,2));
test('pocket quoted comma title',()=>assert.equal(C.parsePocketCsv(POCKET)[0].title,'Hello, World'));
test('pocket pipe tags',()=>assert.deepEqual(C.parsePocketCsv(POCKET)[0].tags,['tech','reading']));
test('pocket archive status',()=>assert.equal(C.parsePocketCsv(POCKET)[1].status,'archived'));
test('pocket timestamp',()=>assert.match(C.parsePocketCsv(POCKET)[0].createdAt,/2023/));
test('instapaper csv',()=>assert.equal(C.parseInstapaperCsv('URL,Title,Selection,Folder,Timestamp\nhttps://b.test/x,Title X,,Unread,1700000000\n')[0].url,'https://b.test/x'));
test('csv escaped quotes',()=>assert.equal(C.parseCsv('a,b\n"say ""hi""",2')[1][0],'say "hi"'));
test('csv empty',()=>assert.deepEqual(C.parsePocketCsv('title,url\n'),[]));
// create/search/filter
const lib=[C.createArticle({title:'Alpha Tech',text:'about robots and code',tags:['tech'],status:'unread',favorite:true,createdAt:'2026-01-01T00:00:00Z'}),
C.createArticle({title:'Beta Food',text:'about cooking rice',tags:['food'],status:'archived',createdAt:'2026-01-03T00:00:00Z'}),
C.createArticle({title:'Gamma Tech',text:'more code here',tags:['tech'],status:'reading',queued:true,progress:50,createdAt:'2026-01-02T00:00:00Z'})];
test('create defaults',()=>{const a=C.createArticle({});assert.equal(a.status,'unread');assert.ok(a.id);});
test('create computes words',()=>assert.equal(lib[0].wordCount,4));
test('search title',()=>assert.equal(C.searchArticles(lib,'alpha').length,1));
test('search body',()=>assert.equal(C.searchArticles(lib,'robots').length,1));
test('search tag',()=>assert.equal(C.searchArticles(lib,'tech').length,2));
test('search empty returns all',()=>assert.equal(C.searchArticles(lib,'').length,3));
test('filter unread',()=>assert.equal(C.filterSort(lib,{filter:'unread'}).length,1));
test('filter favorite',()=>assert.equal(C.filterSort(lib,{filter:'favorite'})[0].title,'Alpha Tech'));
test('filter queued',()=>assert.equal(C.filterSort(lib,{filter:'queued'})[0].title,'Gamma Tech'));
test('filter by tag',()=>assert.equal(C.filterSort(lib,{tag:'food'}).length,1));
test('sort newest',()=>assert.equal(C.filterSort(lib,{sort:'newest'})[0].title,'Beta Food'));
test('sort title',()=>assert.equal(C.filterSort(lib,{sort:'title'})[0].title,'Alpha Tech'));
test('sort progress',()=>assert.equal(C.filterSort(lib,{sort:'progress'})[0].progress,50));
// highlights/notes export
test('add highlight',()=>{const a=C.createArticle({text:'hello world'});const h=C.addHighlight(a,'hello');assert.equal(a.highlights.length,1);assert.equal(h.text,'hello');});
test('empty highlight rejected',()=>assert.equal(C.addHighlight(C.createArticle({}),'  '),null));
test('export markdown has title+highlight',()=>{const a=C.createArticle({title:'T',url:'https://x.test',paragraphs:['Body text'],tags:['a']});C.addHighlight(a,'Body');const md=C.exportMarkdown(a);assert.match(md,/# T/);assert.match(md,/Highlights/);});
test('export html escapes',()=>assert.ok(C.exportHtml(C.createArticle({title:'<b>x</b>',paragraphs:['<script>']})).includes('&lt;script&gt;')));
test('library csv header',()=>assert.match(C.libraryCsv(lib),/^title,url,time_added,tags,status/));
test('library csv rows',()=>assert.equal(C.libraryCsv(lib).split('\n').length,4));
test('highlights export empty',()=>assert.match(C.highlightsExport(lib),/No highlights/));
// pasted/markdown
test('parse pasted markdown title',()=>assert.equal(C.parsePasted('# My Title\n\nHello **world** this is body.').title,'My Title'));
test('parse pasted strips bold',()=>assert.ok(!C.parsePasted('# T\n\nHello **world**').text.includes('**')));
test('parse pasted html',()=>assert.equal(C.parsePasted(HTML).title,'Great Article'));
test('markdown link to text',()=>assert.equal(C.markdownToText('[click](https://x.test)'),'click'));
// stats/progress/backup
test('stats counts',()=>{const s=C.stats(lib,new Date('2026-01-03T12:00:00Z'));assert.equal(s.saved,3);assert.equal(s.favorites,1);});
test('stats tags',()=>assert.equal(C.stats(lib).tags.tech,2));
test('stats words',()=>assert.ok(C.stats(lib).words>0));
test('progress half',()=>assert.equal(C.progressFromScroll(500,1500,500),50));
test('progress clamp',()=>assert.equal(C.progressFromScroll(9999,1500,500),100));
test('progress short page 100',()=>assert.equal(C.progressFromScroll(0,400,500),100));
test('backup restore roundtrip',()=>{const r=C.restore(C.backup(lib,{theme:'dark'}));assert.equal(r.articles.length,3);assert.equal(r.settings.theme,'dark');});
test('restore invalid throws',()=>assert.throws(()=>C.restore('{"nope":1}'),/Invalid/));
test('esc html',()=>assert.equal(C.esc('<a href="x">'), '&lt;a href=&quot;x&quot;&gt;'));
