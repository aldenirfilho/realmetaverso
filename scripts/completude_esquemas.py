"""Esquemas SVG inline da página /completude/ (cores pelas variáveis da pele)."""
F = 'font-family:var(--f-corpo)'
T = lambda x,y,s,cls='',anchor='middle',size=15,w=400,fill='var(--tinta)': (
    f'<text x="{x}" y="{y}" text-anchor="{anchor}" style="{F};font-size:{size}px;font-weight:{w};fill:{fill}">{s}</text>')

def wrap(svg_body, vb, label):
    return (f'<figure class="esq"><svg viewBox="{vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{label}">'
            '<defs><marker id="seta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
            '<path d="M0 0 L10 5 L0 10 Z" style="fill:var(--ouro)"/></marker></defs>'
            + svg_body + '</svg></figure>')

def estrutura():
    mov = [('🐦','I','O menino Pisá','história'),('🧠','II','A mente diversa','neurodiversidade'),('📖','III','Dicionário','conceitos'),
           ('⚙️','IV','Maquinário','o mecanismo'),('🕊️','V','Conclusão','o pedido'),('⚡','VI','Geradores','a sociedade')]
    b = []
    pos = [(20,60),(230,60),(440,60),(440,250),(230,250),(20,250)]
    for (em,n,t,s),(x,y) in zip(mov,pos):
        b.append(f'<rect x="{x}" y="{y}" width="180" height="120" rx="14" style="fill:var(--painel);stroke:var(--linha);stroke-width:2"/>')
        b.append(T(x+90,y+40,em,size=26)); b.append(T(x+90,y+72,f'{n} · {t}',size=16,w=700,fill='var(--ouro2)')); b.append(T(x+90,y+97,s,size=14,fill='var(--tinta2)'))
    for (x1,y1,x2,y2) in [(200,120,230,120),(410,120,440,120),(530,180,530,250),(440,310,410,310),(230,310,200,310)]:
        b.append(f'<line x1="{x1}" y1="{y1}" x2="{x2-4 if x2>x1 else x2+4}" y2="{y2-4 if y2>y1 else y2}" style="stroke:var(--ouro);stroke-width:2.5" marker-end="url(#seta)"/>')
    # faixas de leitura
    b.append(f'<rect x="20" y="16" width="390" height="30" rx="8" style="fill:var(--ciano);opacity:.16"/>'); b.append(T(215,37,'A pessoa: de onde vem a obra',size=14,w=700,fill='var(--ciano)'))
    b.append(f'<rect x="440" y="16" width="180" height="30" rx="8" style="fill:var(--ambar);opacity:.18"/>'); b.append(T(530,37,'O mecanismo',size=14,w=700,fill='var(--ambar)'))
    b.append(f'<rect x="20" y="384" width="600" height="30" rx="8" style="fill:var(--ouro);opacity:.16"/>'); b.append(T(320,405,'A saída: justiça justa e uma sociedade que gerencia em vez de explorar',size=14,w=700,fill='var(--ouro2)'))
    return wrap(''.join(b),'0 0 640 430','Esquema da estrutura da obra: seis movimentos em sequência, da história pessoal e da mente diversa ao dicionário, ao mecanismo do golpe, à conclusão e à teoria dos geradores e gerenciadores')

def mecanismo():
    atos = [('Boa impressão','prova, não simpatia'),('A isca','“o que é isto?”'),('Desviar a atenção','o que mais mudou?'),
            ('Embaralhar ordens','tarifa tem nome'),('Enrolar (“espere 6 meses”)','segunda opinião'),('Usurpar o perfil','o perfil é seu'),
            ('Revelação ardilosa','autorizar ≠ entender'),('Segurar até zerar','pare a sangria'),('Justiça injusta','julgar pelo todo')]
    b = [T(20,26,'Patrimônio e confiança',anchor='start',size=13,w=700,fill='var(--tinta2)'), T(620,26,'Escudo do Reino',anchor='end',size=13,w=700,fill='var(--ciano)')]
    for i,(a,e) in enumerate(atos):
        y = 42 + i*58
        w = 360 - i*36
        b.append(f'<rect x="20" y="{y}" width="360" height="44" rx="8" style="fill:var(--painel2);opacity:.6"/>')
        b.append(f'<rect x="20" y="{y}" width="{max(w,24)}" height="44" rx="8" style="fill:var(--ambar);opacity:{0.85-i*0.06:.2f}"/>')
        b.append(T(32,y+28,f'Ato {i+1} · {a}',anchor='start',size=14,w=700,fill='var(--tinta)'))
        b.append(f'<line x1="388" y1="{y+22}" x2="420" y2="{y+22}" style="stroke:var(--ciano);stroke-width:2" marker-end="url(#seta)"/>')
        b.append(f'<rect x="426" y="{y+4}" width="194" height="36" rx="18" style="fill:var(--painel);stroke:var(--ciano);stroke-width:1.5"/>')
        b.append(T(523,y+27,'🛡️ '+e,size=13,fill='var(--tinta)'))
    b.append(T(200,580,'↓ a barra encolhe até zerar',size=13,fill='var(--tinta2)'))
    return wrap(''.join(b),'0 0 640 595','Esquema do mecanismo: nove atos em escada, com a barra do patrimônio e da confiança encolhendo de ato em ato até zerar; ao lado de cada ato, o escudo do Reino que o desarma')

def propostas():
    p = [('📋','Check-list obrigatório','em toda ordem de corretagem',(150,90)),('🅰️','RISCOS EM NEGRITO','e caixa alta, antes do “ok”',(490,90)),
         ('🧩','Contratos adaptados','a cada condição de quem assina',(150,330)),('📜','Lei protetiva','contra quem explora vulneráveis',(490,330))]
    b = ['<circle cx="320" cy="210" r="78" style="fill:var(--painel);stroke:var(--ouro);stroke-width:3"/>',
         T(320,200,'⚖️',size=30), T(320,232,'Justiça Justa',size=17,w=700,fill='var(--ouro2)')]
    for em,t,s,(x,y) in p:
        b.append(f'<line x1="320" y1="210" x2="{x}" y2="{y}" style="stroke:var(--linha);stroke-width:2;stroke-dasharray:5 5"/>')
        b.append(f'<rect x="{x-130}" y="{y-48}" width="260" height="96" rx="14" style="fill:var(--painel);stroke:var(--ciano);stroke-width:1.8"/>')
        b.append(T(x,y-14,em,size=22)); b.append(T(x,y+12,t,size=15,w=700,fill='var(--ouro2)')); b.append(T(x,y+32,s,size=13,fill='var(--tinta2)'))
    b.append(T(320,410,'“As modificações são simples e sem custo: é só mudar a forma de confirmar as ordens.”',size=13,fill='var(--tinta2)'))
    return wrap(''.join(b),'0 0 640 425','Esquema das propostas da obra: ao centro a Justiça Justa, ligada a quatro pedidos: check-list obrigatório nas ordens, riscos em negrito e caixa alta, contratos adaptados a cada condição e lei protetiva contra quem explora vulneráveis')

def geradores():
    b = ['<circle cx="180" cy="150" r="98" style="fill:var(--painel);stroke:var(--ambar);stroke-width:3"/>',
         T(180,128,'⚡',size=28), T(180,160,'Geradores',size=19,w=700,fill='var(--ambar)'), T(180,183,'criam · enfrentam',size=13,fill='var(--tinta2)'), T(180,201,'abrem caminho',size=13,fill='var(--tinta2)'),
         '<circle cx="460" cy="150" r="98" style="fill:var(--painel);stroke:var(--ciano);stroke-width:3"/>',
         T(460,128,'🗂️',size=28), T(460,160,'Gerenciadores',size=19,w=700,fill='var(--ciano)'), T(460,183,'arquivam · organizam',size=13,fill='var(--tinta2)'), T(460,201,'reproduzem · orientam',size=13,fill='var(--tinta2)'),
         '<path d="M262 100 Q320 60 378 100" style="fill:none;stroke:var(--ouro);stroke-width:2.5" marker-end="url(#seta)"/>',
         T(320,64,'a obra gerada',size=13,w=700,fill='var(--ouro2)'),
         '<path d="M378 200 Q320 240 262 200" style="fill:none;stroke:var(--ouro);stroke-width:2.5" marker-end="url(#seta)"/>',
         T(320,252,'educação e proteção',size=13,w=700,fill='var(--ouro2)'),
         T(20,292,'Estimativa do autor (sem fonte científica):',anchor='start',size=13,w=700,fill='var(--tinta2)'),
         '<rect x="20" y="304" width="600" height="26" rx="6" style="fill:var(--painel2)"/>', T(608,322,'sociedade · 100%',anchor='end',size=12,fill='var(--tinta2)'),
         '<rect x="20" y="340" width="90" height="26" rx="6" style="fill:var(--ambar);opacity:.75"/>', T(120,358,'menos de 5% · condição de TDAH (barra fora de escala)',anchor='start',size=12,fill='var(--tinta)'),
         '<rect x="20" y="376" width="22" height="26" rx="6" style="fill:var(--ambar)"/>', T(52,394,'0,5% · dupla excepcionalidade, o “cérebro” que gera soluções',anchor='start',size=12,fill='var(--tinta)')]
    return wrap(''.join(b),'0 0 640 415','Esquema dos Geradores e Gerenciadores: dois círculos ligados por setas, a obra gerada passa aos gerenciadores e volta como educação e proteção; abaixo, barras com a estimativa do autor de menos de 5% e de 0,5% da população')
