"""HermiT readiness check. stdin: {required, available}; argv[1]: ontology path."""
import json, sys
from owlready2 import World, Thing, ObjectProperty, sync_reasoner

world = World()
onto = world.get_ontology("file://" + sys.argv[1]).load()
data = json.load(sys.stdin)
ind = lambda i: onto.search_one(iri="*#" + i)
with onto:
    class Setup(Thing): pass
    class hasAvailable(ObjectProperty): pass
    class ReadySetup(Thing): pass
    expr = Setup
    for r in data["required"]:
        expr = expr & hasAvailable.value(ind(r))
    ReadySetup.equivalent_to = [expr]   # in memory only; the .owl file is not changed
    setup = Setup("current_setup")
    setup.hasAvailable = [x for x in map(ind, data["available"]) if x]
    sync_reasoner(world, debug=0)       # HermiT
print(json.dumps({"ready": ReadySetup in setup.is_a or isinstance(setup, ReadySetup)}))
